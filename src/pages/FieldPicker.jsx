import "../styles/FieldPicker.css";

const fields = [
  { id: "mami", title: "Mami", subtitle: "Infermieri e kujdesit për nënën dhe foshnjën", icon: "✳", tone: "rose" },
  { id: "infermieri", title: "Infermieri", subtitle: "Njohuritë dhe praktika e infermierisë", icon: "+", tone: "blue" },
  { id: "teknik-laboratori", title: "Teknik Laboratori", subtitle: "Analiza, laborator dhe diagnostikim", icon: "⌕", tone: "amber" },
  { id: "imazheri", title: "Imazheri", subtitle: "Radiologji dhe teknika të imazherisë", icon: "◉", tone: "violet" },
];

function AccountActions({ user, isAdmin, onOpenAuth, onSignOut, onOpenAdmin }) {
  if (!user) {
    return (
      <div className="accountActions">
        <button className="accountAction" type="button" onClick={() => onOpenAuth("signin")}>Hyr</button>
        <button className="accountAction accountAction--primary" type="button" onClick={() => onOpenAuth("signup")}>Regjistrohu</button>
      </div>
    );
  }

  return (
    <div className="accountActions">
      {isAdmin && <button className="accountAction" type="button" onClick={onOpenAdmin}>Admin</button>}
      <button className="accountAction" type="button" onClick={onSignOut}>Dil</button>
    </div>
  );
}

function FieldPicker({
  onSelectField,
  onSelectTrialField,
  user,
  isAdmin,
  onOpenAuth,
  onSignOut,
  onOpenAdmin,
  showTrials,
  onOpenTrials,
  onCloseTrials,
}) {
  const guestTrials = !user && showTrials;

  return (
    <main className="fieldPicker">
      <header className="fieldHeader">
        <a className="brandMark" href="#home" aria-label="Mentora, faqja kryesore">mentora<span>.</span></a>
        <div className="fieldHeaderActions">
          {user && <span className="accountEmail">{user.email}</span>}
          <AccountActions user={user} isAdmin={isAdmin} onOpenAuth={onOpenAuth} onSignOut={onSignOut} onOpenAdmin={onOpenAdmin} />
        </div>
      </header>

      <section className={`fieldContent ${!user ? "fieldContent--guest" : ""}`} aria-labelledby="field-title">
        {user ? (
          <>
            <div className="welcomeTag"><span className="welcomeDot" /> HAPËSIRA JOTE E MËSIMIT</div>
            <h1 id="field-title">Zgjidh lëndën tënde</h1>
            <p className="fieldIntro">Zgjidh fushën e studimit për të vazhduar me kapitullin falas dhe kuizet e tua.</p>
            <div className="mobileAccountActions">
              <span className="accountEmail">{user.email}</span>
              <AccountActions user={user} isAdmin={isAdmin} onOpenAuth={onOpenAuth} onSignOut={onSignOut} onOpenAdmin={onOpenAdmin} />
            </div>
            <div className="fieldGrid">
              {fields.map((field, index) => (
                <button className={`fieldCard fieldCard--${field.tone}`} key={field.id} onClick={() => onSelectField(field.id)} type="button">
                  <span className="fieldCardTop"><span className="fieldIcon" aria-hidden="true">{field.icon}</span><span className="fieldNumber">0{index + 1}</span></span>
                  <span className="fieldCardTitle">{field.title}</span>
                  <span className="fieldCardSubtitle">{field.subtitle}</span>
                  <span className="fieldCardAction">Hap fushën <span aria-hidden="true">↗</span></span>
                </button>
              ))}
            </div>
            <p className="fieldFootnote"><span aria-hidden="true">✦</span> Kapitulli i parë në secilën fushë është falas.</p>
          </>
        ) : guestTrials ? (
          <>
            <div className="welcomeTag"><span className="welcomeDot" /> KUIZE FALAS PËR VIZITORË</div>
            <h1 id="field-title">Zgjidh kuizin provë</h1>
            <p className="fieldIntro">Çdo kuiz provë ka 50 pyetje nga tema e parë e fushës.</p>
            <button className="trialBackButton" type="button" onClick={onCloseTrials}>← Kthehu</button>
            <div className="fieldGrid trialFieldGrid">
              {fields.map((field) => (
                <button className={`fieldCard fieldCard--${field.tone} trialFieldCard`} key={field.id} onClick={() => onSelectTrialField(field.id)} type="button">
                  <span className="fieldCardTitle">{field.title}</span>
                  <span className="trialCardLabel">Nis kuizin provë <span aria-hidden="true">↗</span></span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="welcomeTag"><span className="welcomeDot" /> PËRGATITU PËR PROVIMIN E LICENCËS</div>
            <h1 id="field-title">Mirë se vjen në Mentora</h1>
            <p className="fieldIntro">Hyr ose krijo llogari për kapitujt falas. Mund të provosh edhe kuizet falas si vizitor.</p>
            <div className="mobileAccountActions guestAccountActions">
              <AccountActions user={null} onOpenAuth={onOpenAuth} />
            </div>
            <button className="guestTrialButton" type="button" onClick={onOpenTrials}>Kuize provë falas <span aria-hidden="true">→</span></button>
          </>
        )}
      </section>
      <footer className="fieldFooter"><span>MËSO <span className="footerDot">•</span> PËRGATITU <span className="footerDot">•</span> ARRIT</span><span>Platformë për përgatitje profesionale</span></footer>
    </main>
  );
}

export default FieldPicker;
