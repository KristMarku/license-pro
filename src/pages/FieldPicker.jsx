import "../styles/FieldPicker.css";

const fields = [
  { id: "mami", title: "Mami", shortTitle: "Mami", subtitle: "Infermieri e kujdesit për nënën dhe foshnjën", icon: "✳", tone: "rose", available: true },
  { id: "infermieri", title: "Infermieri", shortTitle: "Inferm", subtitle: "Njohuritë dhe praktika e infermierisë", icon: "+", tone: "blue", available: true },
  { id: "teknik-laboratori", title: "Teknik Laboratori", shortTitle: "Tek Lab", subtitle: "Analiza, laborator dhe diagnostikim", icon: "⌕", tone: "amber", available: true },
  { id: "imazheri", title: "Imazheri", shortTitle: "Imazheri", subtitle: "Radiologji dhe teknika të imazherisë", icon: "◉", tone: "violet", available: true },
];

function FieldPicker({ onSelectField }) {
  return (
    <main className="fieldPicker">
      <header className="fieldHeader">
        <a className="brandMark" href="#home" aria-label="Mentora, faqja kryesore">mentora<span>.</span></a>
        <div className="accountChip"><span className="accountAvatar">A</span><span>Mirë se u ktheve</span><span className="accountChevron">⌄</span></div>
      </header>

      <section className="fieldContent" aria-labelledby="field-title">
        <div className="welcomeTag"><span className="welcomeDot" /> HAPËSIRA JOTE E MËSIMIT</div>
        <h1 id="field-title">Zgjidh lëndën tënde</h1>
        <p className="fieldIntro">Zgjidh fushën e studimit për të vazhduar me temat dhe kuizet e tua.</p>

        <div className="fieldGrid">
          {fields.map((field, index) => (
            <button
              className={`fieldCard fieldCard--${field.tone} ${field.available ? "" : "fieldCard--soon"}`}
              key={field.id}
              onClick={() => field.available && onSelectField(field.id)}
              aria-disabled={!field.available}
              disabled={!field.available}
              type="button"
            >
              <span className="fieldCardTop"><span className="fieldIcon" aria-hidden="true">{field.icon}</span><span className="fieldNumber">0{index + 1}</span></span>
              <span className="fieldCardTitle fieldCardTitle--full">{field.title}</span>
              <span className="fieldCardTitle fieldCardTitle--short">{field.shortTitle}</span>
              <span className="fieldCardSubtitle">{field.subtitle}</span>
              <span className="fieldCardAction">{field.available ? "Hap fushën" : "Së shpejti"} <span aria-hidden="true">{field.available ? "↗" : "· · ·"}</span></span>
            </button>
          ))}
        </div>
        <p className="fieldFootnote"><span aria-hidden="true">✦</span> Fushën e studimit mund ta ndryshosh në çdo kohë.</p>
      </section>
      <footer className="fieldFooter"><span>MËSO <span className="footerDot">•</span> PËRGATITU <span className="footerDot">•</span> ARRIT</span><span>Platformë për përgatitje profesionale</span></footer>
    </main>
  );
}

export default FieldPicker;
