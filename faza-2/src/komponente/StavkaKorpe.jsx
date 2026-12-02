import Korica from "./Korica.jsx";
import { formatCena, imeAutora } from "../pomocne.js";

function StavkaKorpe({ stavka, knjiga, autor, promeniKolicinu, ukloniIzKorpe, setPoruka }) {
  function izmeniKolicinu(dogadjaj) {
    let kolicina = Number(dogadjaj.target.value);
    if (!Number.isInteger(kolicina) || kolicina < 1) {
      kolicina = 1;
    }
    if (kolicina > knjiga.naStanju) {
      kolicina = knjiga.naStanju;
      setPoruka({ tekst: "Najveća dostupna količina knjige „" + knjiga.naslov + "“ je " + knjiga.naStanju + ".", tip: "info" });
    } else {
      setPoruka(null);
    }
    promeniKolicinu(knjiga.id, kolicina);
  }

  return (
    <div className="stavka-korpe">
      <Korica knjiga={knjiga} autor={autor} />
      <div>
        <strong>
          <a href={"/knjiga/" + knjiga.id}>{knjiga.naslov}</a>
        </strong>
        <p className="autor">
          {imeAutora(autor)} · {formatCena(knjiga.cena)}
        </p>
      </div>
      <input type="number" min="1" max={knjiga.naStanju} value={stavka.kolicina} onChange={izmeniKolicinu} aria-label="Količina" />
      <strong>{formatCena(knjiga.cena * stavka.kolicina)}</strong>
      <button type="button" className="dugme dugme-svetlo dugme-malo" onClick={() => ukloniIzKorpe(knjiga.id)}>Ukloni</button>
    </div>
  );
}

export default StavkaKorpe;
