import "../styles/PackageAccessModal.css";

export default function PackageAccessModal({ fieldTitle, topicCount, onClose }) {
  return (
    <div className="packageModalOverlay" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="packageModal" role="dialog" aria-modal="true" aria-labelledby="packageModalTitle">
        <span className="packageModalHandle" aria-hidden="true" />
        <h2 id="packageModalTitle">Kjo &#235;sht&#235; n&#235; paket&#235;n e plot&#235;</h2>
        <ul className="packageModalFeatures">
          <li><span aria-hidden="true">&#10003;</span> Provime pa limit</li>
          <li><span aria-hidden="true">&#10003;</span> T&#235; {topicCount} temat e Fondit</li>
          <li><span aria-hidden="true">&#10003;</span> Shpjegim p&#235;r &#231;do pyetje</li>
        </ul>
        <div className="packageModalPrice">
          <strong>3.000 lek&#235;</strong>
          <span>(30 mij&#235; lek&#235; t&#235; vjetra)</span>
        </div>
        <a className="packageModalCta" href="https://ig.me/m/mentora.edu.al.2" target="_blank" rel="noreferrer">
          Dua t&#235; blej paket&#235;n e plot&#235;
        </a>
        <button className="packageModalClose" type="button" onClick={onClose}>Mbyll</button>
      </section>
    </div>
  );
}