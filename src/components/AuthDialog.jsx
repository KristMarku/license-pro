import { useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "../styles/Auth.css";

function AuthDialog({ initialMode = "signin", onClose }) {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage("");
    setErrorMessage("");

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;

        if (data.session) {
          onClose();
        } else {
          setMessage("Kontrollo email-in dhe konfirmo llogarinë për t'u regjistruar.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        onClose();
      }
    } catch (error) {
      setErrorMessage(error.message || "Veprimi nuk u krye. Provo përsëri.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="authOverlay" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="authDialog" role="dialog" aria-modal="true" aria-labelledby="authTitle">
        <button className="authClose" type="button" onClick={onClose} aria-label="Mbyll">×</button>
        <p className="authEyebrow">MENTORA</p>
        <h2 id="authTitle">{mode === "signup" ? "Krijo llogarinë" : "Mirë se u ktheve"}</h2>
        <p className="authDescription">
          {mode === "signup"
            ? "Regjistrohu për të praktikuar kapitullin falas në secilën fushë."
            : "Hyr në llogarinë tënde për të vazhduar."}
        </p>

        <div className="authTabs" role="tablist" aria-label="Hyr ose regjistrohu">
          <button type="button" role="tab" aria-selected={mode === "signin"} onClick={() => setMode("signin")}>Hyr</button>
          <button type="button" role="tab" aria-selected={mode === "signup"} onClick={() => setMode("signup")}>Regjistrohu</button>
        </div>

        <form onSubmit={handleSubmit}>
          <label htmlFor="authEmail">Email</label>
          <input id="authEmail" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          <label htmlFor="authPassword">Fjalëkalimi</label>
          <input id="authPassword" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={6} required value={password} onChange={(event) => setPassword(event.target.value)} />
          {message && <p className="authMessage" role="status">{message}</p>}
          {errorMessage && <p className="quizMessage" role="alert">{errorMessage}</p>}
          <button className="authSubmit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Duke vazhduar…" : mode === "signup" ? "Krijo llogarinë" : "Hyr"}
          </button>
        </form>
      </section>
    </div>
  );
}

export default AuthDialog;
