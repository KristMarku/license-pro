import "../styles/LandingPage.css";

const fields = [
  { id: "mami", title: "Mami", tone: "rose" },
  { id: "infermieri", title: "Infermieri", tone: "blue" },
  { id: "teknik-laboratori", title: "Teknik Laboratori", tone: "amber" },
  { id: "imazheri", title: "Imazheri", tone: "violet" },
];

export default function LandingPage({ onSelectField, onSignIn, isAuthenticated, username, onSignOut }) {
  return (
    <main className="landingPage">
      <a className="landingBrand" href="#home" aria-label="Mentora, faqja kryesore">mentora<span>.</span></a>
      {isAuthenticated ? (
        <div className="landingUserControls">
          <span className="landingUsername">{username}</span>
          <button className="landingSignInButton landingLogoutButton" type="button" onClick={onSignOut}>Log out</button>
        </div>
      ) : (
        <button className="landingSignInButton" type="button" onClick={onSignIn}>Sign in</button>
      )}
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
        <button className="landingPackageButton" type="button">
          KËRKO PAKETËN E PLOTË
        </button>
      </section>
    </main>
  );
}
