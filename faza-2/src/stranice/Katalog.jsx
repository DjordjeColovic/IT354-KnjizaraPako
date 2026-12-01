import { useState, useEffect } from "react";
import Poruka from "../komponente/Poruka.jsx";
import KnjigaKartica from "../komponente/KnjigaKartica.jsx";
import { ucitaj } from "../api.js";
import { porukaIzAdrese, greska, procitajParametar, imeAutora } from "../pomocne.js";

function odgovaraCeni(cena, opseg) {
  if (opseg === "do-1000") {
    return cena <= 1000;
  }
  if (opseg === "1000-1500") {
    return cena > 1000 && cena <= 1500;
  }
  if (opseg === "preko-1500") {
    return cena > 1500;
  }
  return true;
}

function sortiraj(knjige, nacin) {
  const kopija = [...knjige];
  if (nacin === "cena-rastuce") {
    return kopija.sort((a, b) => a.cena - b.cena);
  }
  if (nacin === "cena-opadajuce") {
    return kopija.sort((a, b) => b.cena - a.cena);
  }
  if (nacin === "godina") {
    return kopija.sort((a, b) => b.godina - a.godina);
  }
  return kopija.sort((a, b) => a.naslov.localeCompare(b.naslov, "sr"));
}

function Katalog() {
  const [knjige, setKnjige] = useState([]);
  const [autori, setAutori] = useState([]);
  const [zanrovi, setZanrovi] = useState([]);
  const [recenzije, setRecenzije] = useState([]);
  const [poruka, setPoruka] = useState(porukaIzAdrese());
  const [pretraga, setPretraga] = useState(procitajParametar("pretraga") || "");
  const [zanr, setZanr] = useState(procitajParametar("zanr") || "");
  const [povez, setPovez] = useState("");
  const [cena, setCena] = useState("");
  const [samoNaStanju, setSamoNaStanju] = useState(false);
  const [sortiranje, setSortiranje] = useState("naslov");

  useEffect(() => {
    async function ucitajKatalog() {
      try {
        const [sveKnjige, sviAutori, sviZanrovi, sveRecenzije] = await Promise.all([
          ucitaj("/knjige"),
          ucitaj("/autori"),
          ucitaj("/zanrovi"),
          ucitaj("/recenzije")
        ]);
        setKnjige(sveKnjige);
        setAutori(sviAutori);
        setZanrovi(sviZanrovi);
        setRecenzije(sveRecenzije);
      } catch (e) {
        setPoruka(greska(e.message));
      }
    }
    ucitajKatalog();
  }, []);

  function nadjiAutora(knjiga) {
    return autori.find((autor) => autor.id === knjiga.autorId);
  }

  function ponisti() {
    setPretraga("");
    setZanr("");
    setPovez("");
    setCena("");
    setSamoNaStanju(false);
  }

  const tekst = pretraga.trim().toLowerCase();
  const filtrirane = knjige.filter((knjiga) => {
    const autor = imeAutora(nadjiAutora(knjiga)).toLowerCase();
    const odgovaraTekstu = knjiga.naslov.toLowerCase().includes(tekst) || autor.includes(tekst);
    const odgovaraZanru = zanr === "" || knjiga.zanrId === Number(zanr);
    const odgovaraPovezu = povez === "" || knjiga.povez === povez;
    const odgovaraStanju = !samoNaStanju || knjiga.naStanju > 0;
    return odgovaraTekstu && odgovaraZanru && odgovaraPovezu && odgovaraStanju && odgovaraCeni(knjiga.cena, cena);
  });

  return (
    <>
      <Poruka poruka={poruka} />
      <h1>Katalog</h1>

      <div className="katalog">
        <aside className="kartica filteri">
          <label htmlFor="pretraga">Pretraga</label>
          <input type="search" id="pretraga" placeholder="Naslov ili autor" value={pretraga} onChange={(e) => setPretraga(e.target.value)} />

          <label htmlFor="filter-zanr">Žanr</label>
          <select id="filter-zanr" value={zanr} onChange={(e) => setZanr(e.target.value)}>
            <option value="">Svi žanrovi</option>
            {zanrovi.map((element) => (
              <option key={element.id} value={element.id}>{element.naziv}</option>
            ))}
          </select>

          <label htmlFor="filter-povez">Povez</label>
          <select id="filter-povez" value={povez} onChange={(e) => setPovez(e.target.value)}>
            <option value="">Svi</option>
            <option value="mek">Mek</option>
            <option value="tvrd">Tvrd</option>
          </select>

          <label htmlFor="filter-cena">Cena</label>
          <select id="filter-cena" value={cena} onChange={(e) => setCena(e.target.value)}>
            <option value="">Sve cene</option>
            <option value="do-1000">Do 1000 din</option>
            <option value="1000-1500">Od 1000 do 1500 din</option>
            <option value="preko-1500">Preko 1500 din</option>
          </select>

          <label htmlFor="samo-na-stanju" className="izbor-stanja">
            <input type="checkbox" id="samo-na-stanju" checked={samoNaStanju} onChange={(e) => setSamoNaStanju(e.target.checked)} />
            Samo knjige na stanju
          </label>

          <button type="button" className="dugme dugme-svetlo dugme-malo" onClick={ponisti}>Poništi filtere</button>
        </aside>

        <section>
          <div className="rezultati-info">
            <span>Pronađeno knjiga: {filtrirane.length}</span>
            <select value={sortiranje} onChange={(e) => setSortiranje(e.target.value)}>
              <option value="naslov">Naslov A–Ž</option>
              <option value="cena-rastuce">Cena rastuće</option>
              <option value="cena-opadajuce">Cena opadajuće</option>
              <option value="godina">Najnovije izdanje</option>
            </select>
          </div>
          <div className="knjige-mreza">
            {filtrirane.length === 0 && <p className="prazno">Nema knjiga koje odgovaraju izabranim filterima.</p>}
            {sortiraj(filtrirane, sortiranje).map((knjiga) => (
              <KnjigaKartica key={knjiga.id} knjiga={knjiga} autor={nadjiAutora(knjiga)} recenzije={recenzije} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

export default Katalog;
