import AuthDialog from "../components/AuthDialog";
import "../styles/FieldPicker.css";

const fields = [
  { id: "infermieri", title: "Infermieri", subtitle: "Njohuritë dhe praktika e infermierisë", icon: "+", tone: "blue" },
  { id: "fizioterapi", title: "Fizioterapi", subtitle: "Rehabilitim dhe terapi fizike", icon: "✣", tone: "green" },
  { id: "mami", title: "Mami", subtitle: "Infermieri e kujdesit për nënën dhe foshnjën", icon: "✳", tone: "rose" },
  { id: "logopedi", title: "Logopedi", subtitle: "Logopedi dhe rehabilitimi i të folurit", icon: "◖", tone: "teal" },
  { id: "teknik-laboratori", title: "Teknik Laboratori", subtitle: "Analiza, laborator dhe diagnostikim", icon: "⌕", tone: "amber" },
  { id: "imazheri", title: "Imazheri", subtitle: "Radiologji dhe teknika të imazherisë", icon: "◉", tone: "violet" },
];

function AccountActions({ isAdmin, onSignOut, onOpenAdmin }) {
  return (
    <div className="accountActions">
      {isAdmin && <button className="accountAction" type="button" onClick={onOpenAdmin}>Admin</button>}
      <button className="accountAction" type="button" onClick={onSignOut}>Dil</button>
    </div>
  );
}

function FieldPicker({ onSelectField, onSelectTrialField, user, isAdmin, onSignOut, onOpenAdmin }) {
  return (
    <main className="fieldPicker">
      <header className="fieldHeader">
        <a className="brandMark" href="#home" aria-label="Mentora, faqja kryesore">mentora<span>.</span></a>
        {user && (
          <div className="fieldHeaderActions">
            <span className="accountEmail">{user.email}</span>
            <AccountActions isAdmin={isAdmin} onSignOut={onSignOut} onOpenAdmin={onOpenAdmin} />
          </div>
        )}
      </header>

      <section className={`fieldContent ${user ? "" : "fieldContent--guest"}`} aria-labelledby="field-title">
        {user ? (
          <>
            <div className="welcomeTag"><span className="welcomeDot" /> HAPËSIRA JOTE E MËSIMIT</div>
            <h1 id="field-title">Zgjidh lëndën tënde</h1>
            <p className="fieldIntro">Zgjidh fushën e studimit për të vazhduar me kapitullin falas dhe kuizet e tua.</p>
            <div className="mobileAccountActions">
              <span className="accountEmail">{user.email}</span>
              <AccountActions isAdmin={isAdmin} onSignOut={onSignOut} onOpenAdmin={onOpenAdmin} />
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
        ) : (
          <>
            <h1 id="field-title">Përgatitu për provimin e licencës</h1>
            <p className="fieldIntro">Hyr ose regjistrohu për kapitullin falas në secilën fushë, ose provo kuizet falas si vizitor.</p>
            <AuthDialog initialMode="signin" />
            <div className="trialSectionHeading">
              <h2>Kuize provë falas</h2>
              <p>Zgjidh fushën për të nisur kuizin me 50 pyetje.</p>
            </div>
            <div className="trialFieldGrid">
              {fields.map((field) => (
                <button className={`trialLaunchButton trialLaunchButton--${field.tone}`} key={field.id} onClick={() => onSelectTrialField(field.id)} type="button">
                  <span>{field.title} – Trial</span>
                  <span className="trialLaunchArrow" aria-hidden="true">↗</span>
                </button>
              ))}
            </div>
          </>
        )}
      </section>
      <footer className="fieldFooter"><span>MËSO <span className="footerDot">•</span> PËRGATITU <span className="footerDot">•</span> ARRIT</span><span>Platformë për përgatitje profesionale</span></footer>
    </main>
  );
}

export default FieldPicker;
