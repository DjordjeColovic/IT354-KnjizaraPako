import { useState } from "react";
import Korica from "./Korica.jsx";
import { formatCena, imeAutora, prosecnaOcena, zvezdice } from "../pomocne.js";

function DetaljiKnjige({ knjiga, autor, zanr, recenzije, korisnik, dodajUKorpu }) {
  const [kolicina, setKolicina] = useState(1);
  const [porukaKorpa, setPorukaKorpa] = useState(null);

  const prosek = prosecnaOcena(recenzije);

  function dodaj() {
    const broj = Number(kolicina);
    if (!Number.isInteger(broj) || broj < 1) {
      setPorukaKorpa({ tekst: "Količina mora biti ceo broj veći od nule.", tip: "greska" });
      return;
    }
    if (!dodajUKorpu(knjiga.id, broj, knjiga.naStanju)) {
      setPorukaKorpa({ tekst: "Na stanju nema dovoljno primeraka za ovu količinu.", tip: "greska" });
      return;
    }
    setPorukaKorpa({ tekst: "Knjiga je dodata u korpu.", tip: "uspeh" });
  }

  let kupovina;
  if (!korisnik) {
    kupovina = <a href="/prijava" className="dugme">Prijavite se za kupovinu</a>;
  } else if (knjiga.naStanju > 0) {
    kupovina = (
      <>
        <input type="number" min="1" max={knjiga.naStanju} value={kolicina} onChange={(e) => setKolicina(e.target.value)} aria-label="Količina" />
        <button type="button" className="dugme" onClick={dodaj}>Dodaj u korpu</button>
      </>
    );
  } else {
    kupovina = <span className="nema-na-stanju">Knjiga trenutno nije na stanju.</span>;
  }

  return (
    <section className="detalji">
      <div>
        <Korica knjiga={knjiga} autor={autor} />
      </div>
      <div>
        <h1>{knjiga.naslov}</h1>
        <p className="autor">{imeAutora(autor)}</p>
        <p className="ocena">
          {recenzije.length > 0
            ? zvezdice(prosek) + " " + prosek.toFixed(1) + " (" + recenzije.length + " recenzija)"
            : "Knjiga još nema ocena."}
        </p>
        <p>{knjiga.opis}</p>
        <div className="podaci-knjige">
          <div className="podatak"><span>Žanr</span>{zanr ? zanr.naziv : "-"}</div>
          <div className="podatak"><span>Godina</span>{knjiga.godina}</div>
          <div className="podatak"><span>Broj strana</span>{knjiga.brojStrana}</div>
          <div className="podatak"><span>Povez</span>{knjiga.povez}</div>
          <div className="podatak"><span>Na stanju</span>{knjiga.naStanju} kom.</div>
        </div>
        <div className="cena">{formatCena(knjiga.cena)}</div>
        <div className="kupovina">{kupovina}</div>
        {porukaKorpa && (
          <div id="poruka-korpa" className={"poruka poruka-" + porukaKorpa.tip}>
            {porukaKorpa.tekst} {porukaKorpa.tip === "uspeh" && <a href="/korpa">Pogledajte korpu</a>}
          </div>
        )}
        {autor && <p className="napomena">O autoru: {autor.biografija}</p>}
      </div>
    </section>
  );
}

export default DetaljiKnjige;
