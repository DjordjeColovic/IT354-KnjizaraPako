import { formatCena } from "../pomocne.js";

function ZbirKorpe({ medjuzbir, dostava }) {
  return (
    <>
      <div className="zbir-red">
        <span>Knjige</span>
        <span>{formatCena(medjuzbir)}</span>
      </div>
      <div className="zbir-red">
        <span>Dostava</span>
        <span>{dostava === 0 ? "besplatna" : formatCena(dostava)}</span>
      </div>
      <div className="zbir-red zbir-ukupno">
        <span>Ukupno</span>
        <span>{formatCena(medjuzbir + dostava)}</span>
      </div>
    </>
  );
}

export default ZbirKorpe;
