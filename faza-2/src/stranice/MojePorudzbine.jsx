import { useState, useEffect } from "react";
import Poruka from "../komponente/Poruka.jsx";
import PorudzbinaKartica from "../komponente/PorudzbinaKartica.jsx";
import { ucitaj, promeni } from "../api.js";
import { porukaIzAdrese, greska, uspeh } from "../pomocne.js";

function MojePorudzbine({ korisnik }) {
  const [porudzbine, setPorudzbine] = useState([]);
  const [stavke, setStavke] = useState([]);
  const [knjige, setKnjige] = useState([]);
  const [ucitano, setUcitano] = useState(false);
  const [poruka, setPoruka] = useState(porukaIzAdrese());

  async function ucitajPorudzbine() {
    const [mojePorudzbine, sveStavke, sveKnjige] = await Promise.all([
      ucitaj("/porudzbine?korisnikId=" + korisnik.id),
      ucitaj("/stavke"),
      ucitaj("/knjige")
    ]);
    setPorudzbine(mojePorudzbine.sort((a, b) => new Date(b.datum) - new Date(a.datum)));
    setStavke(sveStavke);
    setKnjige(sveKnjige);
    setUcitano(true);
  }

  useEffect(() => {
    ucitajPorudzbine().catch((e) => setPoruka(greska(e.message)));
  }, []);

  async function otkaziPorudzbinu(id) {
    if (!confirm("Da li ste sigurni da želite da otkažete porudžbinu?")) {
      return;
    }
    try {
      const porudzbina = await ucitaj("/porudzbine/" + id);
      if (porudzbina.status !== "nova") {
        setPoruka(greska("Porudžbina je već poslata i ne može da se otkaže."));
        await ucitajPorudzbine();
        return;
      }
      await promeni("/porudzbine/" + id, { status: "otkazana" });
      const stavkePorudzbine = stavke.filter((stavka) => stavka.porudzbinaId === id);
      for (const stavka of stavkePorudzbine) {
        const knjiga = await ucitaj("/knjige/" + stavka.knjigaId);
        await promeni("/knjige/" + knjiga.id, { naStanju: knjiga.naStanju + stavka.kolicina });
      }
      setPoruka(uspeh("Porudžbina #" + id + " je otkazana."));
      await ucitajPorudzbine();
    } catch (e) {
      setPoruka(greska(e.message));
    }
  }

  return (
    <>
      <Poruka poruka={poruka} />
      <h1>Moje porudžbine</h1>
      {!ucitano && !poruka && <p className="prazno">Učitavanje...</p>}
      {ucitano && porudzbine.length === 0 && (
        <p className="kartica prazno">
          Još nemate porudžbina. <a href="/katalog">Pogledajte katalog</a>
        </p>
      )}
      {porudzbine.map((porudzbina) => (
        <PorudzbinaKartica
          key={porudzbina.id}
          porudzbina={porudzbina}
          stavke={stavke.filter((stavka) => stavka.porudzbinaId === porudzbina.id)}
          knjige={knjige}
          otkaziPorudzbinu={otkaziPorudzbinu}
        />
      ))}
    </>
  );
}

export default MojePorudzbine;
