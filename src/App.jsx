import { useEffect, useState } from "react";
import Home from "./pages/Home";
import LandingPage from "./pages/LandingPage";
import AdminUsersPanel from "./components/AdminUsersPanel";
import SignInModal from "./components/SignInModal";
import { loadFieldStructure } from "./data/fieldStructures";
import { supabase } from "./lib/supabaseClient";

function App() {
  const [selectedField, setSelectedField] = useState(null);
  const [initialNodeType, setInitialNodeType] = useState(null);
  const [structure, setStructure] = useState(null);
  const [structureError, setStructureError] = useState("");
  const [session, setSession] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAdminReady, setIsAdminReady] = useState(false);
  const [username, setUsername] = useState("");
  const [accessFields, setAccessFields] = useState([]);
  const [theme, setTheme] = useState(
    () => window.localStorage.getItem("mentora-theme") ?? "light",
  );

  useEffect(() => {
    let isMounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (isMounted) {
        setSession(data.session);
        setIsAuthReady(true);
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      setIsAuthReady(true);
      setIsAdminReady(!nextSession?.user);
      if (event === "SIGNED_IN") setIsSignInOpen(false);
    });

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    window.localStorage.setItem("mentora-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (!selectedField) {
      setStructure(null);
      setStructureError("");
      return undefined;
    }

    let isCurrent = true;
    setStructure(null);
    setStructureError("");
    loadFieldStructure(selectedField, { includeTrial: true })
      .then((fieldStructure) => isCurrent && setStructure(fieldStructure))
      .catch((error) => isCurrent && setStructureError(error.message || "Fusha nuk u ngarkua."));

    return () => { isCurrent = false; };
  }, [selectedField, session?.user?.id]);

  useEffect(() => {
    const user = session?.user;
    if (!user) {
      setIsAdmin(false);
      setUsername("");
      setAccessFields([]);
      setIsAdminReady(true);
      return undefined;
    }

    let isCurrent = true;
    setIsAdminReady(false);
    Promise.all([
      supabase.from("profiles").select("is_admin, username").eq("id", user.id).maybeSingle(),
      supabase.from("user_field_access").select("field_id, expires_at").eq("user_id", user.id),
    ]).then(([profileResult, accessResult]) => {
      if (!isCurrent) return;
      setIsAdmin(Boolean(profileResult.data?.is_admin));
      setUsername(profileResult.data?.username || user.user_metadata?.username || user.email?.split("@")[0] || "Përdorues");
      setAccessFields((accessResult.data ?? [])
        .filter((item) => !item.expires_at || new Date(item.expires_at).getTime() > Date.now())
        .map((item) => item.field_id));
      setIsAdminReady(true);
    });

    return () => { isCurrent = false; };
  }, [session?.user?.id]);

  const user = session?.user ?? null;
  const hasFullAccess = Boolean(isAdmin || accessFields.includes(selectedField));

  async function signOut() {
    await supabase.auth.signOut();
    setSelectedField(null);
  }

  function openField(fieldId) {
    setInitialNodeType(null);
    setSelectedField(fieldId);
  }

  return (
    <div className="appShell" data-theme={theme}>
      <button
        className="themeToggle"
        type="button"
        aria-label={`Aktivizo modalitetin ${theme === "light" ? "e errët" : "e çelët"}`}
        aria-pressed={theme === "dark"}
        onClick={() => setTheme((current) => current === "light" ? "dark" : "light")}
      >
        <span aria-hidden="true">{theme === "light" ? "☾" : "☀"}</span>
      </button>

      {!isAuthReady || (user && !isAdminReady) ? (
        <main className="appStatus">Mentora</main>
      ) : user && isAdmin ? (
        <AdminUsersPanel onClose={signOut} isPage />
      ) : selectedField && structure ? (
        <Home
          key={`${selectedField}:${user?.id ?? "guest"}:${initialNodeType ?? "field"}`}
          structure={structure}
          initialNodeType={initialNodeType}
          user={user}
          hasFullAccess={hasFullAccess}
          onSignOut={signOut}
          onChangeField={() => { setSelectedField(null); setInitialNodeType(null); }}
        />
      ) : selectedField && structureError ? (
        <main className="appStatus"><p>{structureError}</p><button onClick={() => setSelectedField(null)}>Kthehu te fushat</button></main>
      ) : selectedField ? (
        <main className="appStatus">Duke ngarkuar fushën…</main>
      ) : (
        <LandingPage
          onSelectField={openField}
          onSignIn={() => setIsSignInOpen(true)}
          isAuthenticated={Boolean(user)}
          username={username}
          onSignOut={signOut}
        />
      )}

      {isSignInOpen && <SignInModal onClose={() => setIsSignInOpen(false)} />}
    </div>
  );
}

export default App;
