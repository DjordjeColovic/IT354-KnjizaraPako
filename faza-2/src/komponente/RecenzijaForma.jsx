import { useState, useEffect, useRef } from "react";
import Poruka from "./Poruka.jsx";

function RecenzijaForma({ recenzijaZaIzmenu, poruka, setPoruka, sacuvajRecenziju, otkaziIzmenu }) {
  const [ocena, setOcena] = useState("");
  const [tekst, setTekst] = useState("");
  const [slanje, setSlanje] = useState(false);
  const sekcija = useRef(null);

  useEffect(() => {
    if (recenzijaZaIzmenu) {
      setOcena(String(recenzijaZaIzmenu.ocena));
      setTekst(recenzijaZaIzmenu.tekst);
      sekcija.current.scrollIntoView({ behavior: "smooth" });
    } else {
      setOcena("");
      setTekst("");
    }
  }, [recenzijaZaIzmenu]);

  async function posalji(dogadjaj) {
    dogadjaj.preventDefault();
    if (!ocena) {
      setPoruka({ tekst: "Izaberite ocenu.", tip: "greska" });
      return;
    }
    if (tekst.trim().length < 5) {
      setPoruka({ tekst: "Utisak mora da ima najmanje 5 karaktera.", tip: "greska" });
      return;
    }
    setSlanje(true);
    await sacuvajRecenziju(Number(ocena), tekst.trim());
    setSlanje(false);
  }

  return (
    <section className="kartica" ref={sekcija}>
      <h2>{recenzijaZaIzmenu ? "Izmena recenzije" : "Napišite recenziju"}</h2>
      <Poruka poruka={poruka} />
      <form onSubmit={posalji} noValidate>
        <div className="polje">
          <label htmlFor="ocena">Ocena</label>
          <select id="ocena" value={ocena} onChange={(e) => setOcena(e.target.value)}>
            <option value="">Izaberite ocenu</option>
            <option value="5">5 – odlična</option>
            <option value="4">4 – vrlo dobra</option>
            <option value="3">3 – dobra</option>
            <option value="2">2 – slaba</option>
            <option value="1">1 – loša</option>
          </select>
        </div>
        <div className="polje">
          <label htmlFor="tekst">Utisak</label>
          <textarea id="tekst" maxLength="500" value={tekst} onChange={(e) => setTekst(e.target.value)} />
        </div>
        <div className="obrazac-dno">
          <button type="submit" className="dugme" disabled={slanje}>{recenzijaZaIzmenu ? "Sačuvaj izmenu" : "Objavi recenziju"}</button>
          {recenzijaZaIzmenu && (
            <button type="button" className="dugme dugme-svetlo" onClick={otkaziIzmenu}>Otkaži izmenu</button>
          )}
        </div>
      </form>
    </section>
  );
}

export default RecenzijaForma;
