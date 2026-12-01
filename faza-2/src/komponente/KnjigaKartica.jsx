import Korica from "./Korica.jsx";
import { formatCena, imeAutora, prosecnaOcena, zvezdice } from "../pomocne.js";

function KnjigaKartica({ knjiga, autor, recenzije }) {
  const recenzijeKnjige = recenzije.filter((recenzija) => recenzija.knjigaId === knjiga.id);
  const adresa = "/knjiga/" + knjiga.id;

  let stanje;
  if (knjiga.naStanju === 0) {
    stanje = <span className="nema-na-stanju">Nema na stanju</span>;
  } else if (recenzijeKnjige.length > 0) {
    stanje = <span className="ocena">{zvezdice(prosecnaOcena(recenzijeKnjige))} ({recenzijeKnjige.length})</span>;
  } else {
    stanje = <span className="ocena">Bez ocena</span>;
  }

  return (
    <article className="knjiga-kartica">
      <a href={adresa}>
        <Korica knjiga={knjiga} autor={autor} />
      </a>
      <h3>
        <a href={adresa}>{knjiga.naslov}</a>
      </h3>
      <p className="autor">{imeAutora(autor)}</p>
      <div className="knjiga-dno">
        <span className="cena">{formatCena(knjiga.cena)}</span>
        {stanje}
      </div>
    </article>
  );
}

export default KnjigaKartica;
