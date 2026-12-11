import "../styles/LandingPage.css";

const fields = [
  { id: "infermieri", title: "Infermieri", tone: "blue" },
  { id: "mami", title: "Mami", tone: "rose" },
  { id: "teknik-laboratori", title: "Teknik Laboratori", tone: "amber" },
  { id: "imazheri", title: "Teknik Imazherie", tone: "violet" },
];

export default function LandingPage({ onSelectField, onSignIn, isAuthenticated, username, onSignOut, theme, onToggleTheme }) {
  return (
    <main className="landingPage">
      <header className="landingHeader">
        <a className="landingBrand" href="#home" aria-label="Mentora, faqja kryesore">mentora<span>.</span></a>
        <div className="landingHeaderActions">
          <button
            className="landingThemeToggle"
            type="button"
            aria-label={`Aktivizo modalitetin ${theme === "light" ? "e errët" : "e çelët"}`}
            aria-pressed={theme === "dark"}
            onClick={onToggleTheme}
          >
            <span aria-hidden="true">{theme === "light" ? "\u263E" : "\u2600"}</span>
          </button>
          {isAuthenticated ? (
            <div className="landingUserControls">
              <span className="landingUsername">{username}</span>
              <button className="landingSignInButton landingLogoutButton" type="button" onClick={onSignOut}>Log out</button>
            </div>
          ) : (
            <button className="landingSignInButton" type="button" onClick={onSignIn}>Sign in</button>
          )}
        </div>
      </header>
      <section className="landingContent" aria-labelledby="landing-title">
        <h1 id="landing-title">Zgjidh fushën e studimit</h1>
        <div className="landingFields">
          {fields.map((field) => (
            <button
              className={`landingField landingField--${field.tone}`}
              key={field.id}
              onClick={() => onSelectField(field.id)}
              type="button"
            >
              {field.title}
            </button>
          ))}
        </div>
        <a className="landingPackageButton" href="https://ig.me/m/mentora.edu.al.2" target="_blank" rel="noreferrer">
          KËRKO PAKETËN E PLOTË
        </a>
      </section>
    </main>
  );
}