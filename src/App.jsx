import { useEffect, useState } from "react";
import Home from "./pages/Home";
import FieldPicker from "./pages/FieldPicker";
import AuthDialog from "./components/AuthDialog";
import AdminPanel from "./components/AdminPanel";
import { loadFieldStructure } from "./data/fieldStructures";
import { supabase } from "./lib/supabaseClient";

function App() {
  const [selectedField, setSelectedField] = useState(null);
  const [initialNodeType, setInitialNodeType] = useState(null);
  const [showTrials, setShowTrials] = useState(false);
  const [structure, setStructure] = useState(null);
  const [structureError, setStructureError] = useState("");
  const [session, setSession] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("signin");
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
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

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setIsAuthReady(true);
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
    loadFieldStructure(selectedField, { includeTrial: !session?.user })
      .then((fieldStructure) => isCurrent && setStructure(fieldStructure))
      .catch((error) => isCurrent && setStructureError(error.message || "Fusha nuk u ngarkua."));

    return () => { isCurrent = false; };
  }, [selectedField, session?.user?.id]);

  useEffect(() => {
    const user = session?.user;
    if (!user) {
      setIsAdmin(false);
      setAccessFields([]);
      return undefined;
    }

    let isCurrent = true;
    Promise.all([
      supabase.from("profiles").select("is_admin").eq("id", user.id).maybeSingle(),
      supabase.from("user_field_access").select("field_id").eq("user_id", user.id),
    ]).then(([profileResult, accessResult]) => {
      if (!isCurrent) return;
      setIsAdmin(Boolean(profileResult.data?.is_admin));
      setAccessFields((accessResult.data ?? []).map((item) => item.field_id));
    });

    return () => { isCurrent = false; };
  }, [session?.user?.id]);

  const user = session?.user ?? null;
  const hasFullAccess = Boolean(isAdmin || accessFields.includes(selectedField));

  async function signOut() {
    await supabase.auth.signOut();
    setSelectedField(null);
  }

  function openAuth(mode = "signin") {
    setAuthMode(mode);
    setIsAuthOpen(true);
  }

  function openField(fieldId) {
    setInitialNodeType(null);
    setShowTrials(false);
    setSelectedField(fieldId);
  }

  function openTrial(fieldId) {
    setInitialNodeType("trial");
    setShowTrials(false);
    setSelectedField(fieldId);
  }

  return (
    <div className="appShell" data-theme={theme}>
      <button
        className="themeToggle"
        type="button"
        aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        aria-pressed={theme === "dark"}
        onClick={() => setTheme((current) => current === "light" ? "dark" : "light")}
      >
        <span aria-hidden="true">{theme === "light" ? "☾" : "☀"}</span>
        {theme === "light" ? "Dark mode" : "Light mode"}
      </button>

      {!isAuthReady ? (
        <main className="appStatus">Mentora</main>
      ) : selectedField && structure ? (
        <Home
          key={`${selectedField}:${user?.id ?? "guest"}:${initialNodeType ?? "field"}`}
          structure={structure}
          initialNodeType={initialNodeType}
          user={user}
          hasFullAccess={hasFullAccess}
          onNeedAuth={() => openAuth("signin")}
          onChangeField={() => { setSelectedField(null); setInitialNodeType(null); setShowTrials(false); }}
        />
      ) : selectedField && structureError ? (
        <main className="appStatus"><p>{structureError}</p><button onClick={() => setSelectedField(null)}>Kthehu te fushat</button></main>
      ) : selectedField ? (
        <main className="appStatus">Duke ngarkuar fushën…</main>
      ) : (
        <FieldPicker
          onSelectField={openField}
          onSelectTrialField={openTrial}
          user={user}
          isAdmin={isAdmin}
          onOpenAuth={openAuth}
          onSignOut={signOut}
          onOpenAdmin={() => setIsAdminOpen(true)}
          showTrials={showTrials}
          onOpenTrials={() => setShowTrials(true)}
          onCloseTrials={() => setShowTrials(false)}
        />
      )}

      {isAuthOpen && <AuthDialog initialMode={authMode} onClose={() => setIsAuthOpen(false)} />}
      {isAdminOpen && isAdmin && <AdminPanel onClose={() => setIsAdminOpen(false)} />}
    </div>
  );
}

export default App;
