import { useState, useEffect } from "react";
import Poruka from "../komponente/Poruka.jsx";
import Korica from "../komponente/Korica.jsx";
import KnjigaKartica from "../komponente/KnjigaKartica.jsx";
import { ucitaj } from "../api.js";
import { porukaIzAdrese, greska, prosecnaOcena } from "../pomocne.js";

function Pocetna() {
  const [knjige, setKnjige] = useState([]);
  const [autori, setAutori] = useState([]);
  const [zanrovi, setZanrovi] = useState([]);
  const [recenzije, setRecenzije] = useState([]);
  const [pretraga, setPretraga] = useState("");
  const [poruka, setPoruka] = useState(porukaIzAdrese());

  useEffect(() => {
    async function ucitajPocetnu() {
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
    ucitajPocetnu();
  }, []);

  function nadjiAutora(knjiga) {
    return autori.find((autor) => autor.id === knjiga.autorId);
  }

  function pretrazi(dogadjaj) {
    dogadjaj.preventDefault();
    window.location.href = "/katalog?pretraga=" + encodeURIComponent(pretraga.trim());
  }

  const najbolje = knjige
    .map((knjiga) => {
      const recenzijeKnjige = recenzije.filter((recenzija) => recenzija.knjigaId === knjiga.id);
      return { knjiga, ocena: prosecnaOcena(recenzijeKnjige) };
    })
    .filter((stavka) => stavka.ocena > 0)
    .sort((a, b) => b.ocena - a.ocena)
    .slice(0, 4);

  const najnovije = [...knjige].sort((a, b) => b.id - a.id).slice(0, 4);

  return (
    <>
      <Poruka poruka={poruka} />

      <section className="uvod">
        <div>
          <h1>Knjige koje ostaju sa vama</h1>
          <p>Domaći pisci, svetski klasici, fantastika i popularna nauka na jednom mestu. Dostava je besplatna za porudžbine od 3000 din.</p>
          <form className="pretraga-uvod" onSubmit={pretrazi}>
            <input type="search" placeholder="Naslov ili autor" value={pretraga} onChange={(e) => setPretraga(e.target.value)} />
            <button type="submit" className="dugme">Pretraži</button>
          </form>
        </div>
        <div className="uvod-korice">
          {knjige.slice(0, 3).map((knjiga) => (
            <Korica key={knjiga.id} knjiga={knjiga} autor={nadjiAutora(knjiga)} />
          ))}
        </div>
      </section>

      <section className="sekcija">
        <h2>Žanrovi</h2>
        <div className="zanrovi-mreza">
          {zanrovi.map((zanr) => (
            <a key={zanr.id} className="zanr-kartica" href={"/katalog?zanr=" + zanr.id}>
              <strong>{zanr.naziv}</strong>
              <span>{knjige.filter((knjiga) => knjiga.zanrId === zanr.id).length} knjiga</span>
            </a>
          ))}
        </div>
      </section>

      <section className="sekcija">
        <h2>Najbolje ocenjene</h2>
        <div className="knjige-mreza">
          {najbolje.map((stavka) => (
            <KnjigaKartica key={stavka.knjiga.id} knjiga={stavka.knjiga} autor={nadjiAutora(stavka.knjiga)} recenzije={recenzije} />
          ))}
        </div>
      </section>

      <section className="sekcija">
        <h2>Novo u ponudi</h2>
        <div className="knjige-mreza">
          {najnovije.map((knjiga) => (
            <KnjigaKartica key={knjiga.id} knjiga={knjiga} autor={nadjiAutora(knjiga)} recenzije={recenzije} />
          ))}
        </div>
      </section>
    </>
  );
}

export default Pocetna;
