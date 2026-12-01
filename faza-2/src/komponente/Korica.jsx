import { imeAutora } from "../pomocne.js";

function Korica({ knjiga, autor }) {
  return (
    <div className="korica" style={{ backgroundColor: knjiga.boja }}>
      <span className="korica-naslov">{knjiga.naslov}</span>
      <span className="korica-autor">{imeAutora(autor)}</span>
    </div>
  );
}

export default Korica;
