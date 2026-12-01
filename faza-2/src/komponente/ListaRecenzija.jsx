import { formatDatum, zvezdice } from "../pomocne.js";

function ListaRecenzija({ recenzije, korisnici, korisnik, zapocniIzmenu, obrisiRecenziju }) {
  function imeKorisnika(id) {
    const pronadjen = korisnici.find((osoba) => osoba.id === id);
    return pronadjen ? pronadjen.ime + " " + pronadjen.prezime.charAt(0) + "." : "Bivši korisnik";
  }

  const sortirane = [...recenzije].sort((a, b) => new Date(b.datum) - new Date(a.datum));
  const admin = korisnik && korisnik.uloga === "admin";

  return (
    <section className="kartica">
      <h2>Recenzije ({recenzije.length})</h2>
      {recenzije.length === 0 && <p className="prazno">Budite prvi koji će oceniti ovu knjigu.</p>}
      {sortirane.map((recenzija) => {
        const svoja = korisnik && recenzija.korisnikId === korisnik.id;
        return (
          <div className="recenzija" key={recenzija.id}>
            <div className="recenzija-zaglavlje">
              <strong>
                {imeKorisnika(recenzija.korisnikId)} <span className="ocena">{zvezdice(recenzija.ocena)}</span>
              </strong>
              <span className="recenzija-datum">{formatDatum(recenzija.datum)}</span>
            </div>
            <p>{recenzija.tekst}</p>
            {(svoja || admin) && (
              <div className="recenzija-akcije">
                {svoja && (
                  <button type="button" className="dugme dugme-svetlo dugme-malo" onClick={() => zapocniIzmenu(recenzija)}>Izmeni</button>
                )}
                <button type="button" className="dugme dugme-opasno dugme-malo" onClick={() => obrisiRecenziju(recenzija.id)}>Obriši</button>
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}

export default ListaRecenzija;
