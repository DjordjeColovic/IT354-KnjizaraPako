import { formatCena, formatDatum } from "../pomocne.js";

function PorudzbinaKartica({ porudzbina, stavke, knjige, otkaziPorudzbinu }) {
  return (
    <article className="kartica">
      <div className="porudzbina-zaglavlje">
        <div>
          <h2>Porudžbina #{porudzbina.id}</h2>
          <span className="napomena">
            {formatDatum(porudzbina.datum)} · {porudzbina.adresa}, {porudzbina.grad}
          </span>
        </div>
        <span className={"status status-" + porudzbina.status}>{porudzbina.status}</span>
      </div>
      <ul className="porudzbina-stavke">
        {stavke.map((stavka) => {
          const knjiga = knjige.find((element) => element.id === stavka.knjigaId);
          return (
            <li key={stavka.id}>
              {knjiga ? knjiga.naslov : "Knjiga više nije u ponudi"} × {stavka.kolicina} – {formatCena(stavka.cena * stavka.kolicina)}
            </li>
          );
        })}
      </ul>
      <div className="porudzbina-zaglavlje">
        <span>
          Dostava: {porudzbina.dostava === 0 ? "besplatna" : formatCena(porudzbina.dostava)} · <strong>Ukupno: {formatCena(porudzbina.ukupno)}</strong>
        </span>
        {porudzbina.status === "nova" && (
          <button type="button" className="dugme dugme-opasno dugme-malo" onClick={() => otkaziPorudzbinu(porudzbina.id)}>
            Otkaži porudžbinu
          </button>
        )}
      </div>
    </article>
  );
}

export default PorudzbinaKartica;
