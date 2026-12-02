import { useState, useEffect } from "react";
import { useParams } from "react-router";
import Poruka from "../komponente/Poruka.jsx";
import DetaljiKnjige from "../komponente/DetaljiKnjige.jsx";
import ListaRecenzija from "../komponente/ListaRecenzija.jsx";
import RecenzijaForma from "../komponente/RecenzijaForma.jsx";
import { ucitaj, kreiraj, izmeni, obrisi } from "../api.js";
import { greska, upitPoId } from "../pomocne.js";

function Knjiga({ korisnik, dodajUKorpu }) {
  const { id } = useParams();
  const [knjiga, setKnjiga] = useState(null);
  const [autor, setAutor] = useState(null);
  const [zanr, setZanr] = useState(null);
  const [recenzije, setRecenzije] = useState([]);
  const [korisnici, setKorisnici] = useState([]);
  const [recenzijaZaIzmenu, setRecenzijaZaIzmenu] = useState(null);
  const [poruka, setPoruka] = useState(null);
  const [porukaRecenzija, setPorukaRecenzija] = useState(null);

  useEffect(() => {
    async function ucitajKnjigu() {
      try {
        const pronadjene = await ucitaj("/knjige?id=" + Number(id));
        if (pronadjene.length === 0) {
          window.location.replace("/katalog?poruka=nepostoji");
          return;
        }
        const izabrana = pronadjene[0];
        const [autorKnjige, zanrKnjige, recenzijeKnjige] = await Promise.all([
          ucitaj("/autori/" + izabrana.autorId),
          ucitaj("/zanrovi/" + izabrana.zanrId),
          ucitaj("/recenzije?knjigaId=" + izabrana.id)
        ]);
        const autoriRecenzija = recenzijeKnjige.length > 0
          ? await ucitaj("/korisnici?" + upitPoId("id", recenzijeKnjige.map((recenzija) => recenzija.korisnikId)))
          : [];
        document.title = "Pako | " + izabrana.naslov;
        setKnjiga(izabrana);
        setAutor(autorKnjige);
        setZanr(zanrKnjige);
        setRecenzije(recenzijeKnjige);
        setKorisnici(autoriRecenzija);
      } catch (e) {
        setPoruka(greska(e.message));
      }
    }
    ucitajKnjigu();
  }, [id]);

  async function sacuvajRecenziju(ocena, tekst) {
    try {
      if (recenzijaZaIzmenu) {
        const izmenjena = await izmeni("/recenzije/" + recenzijaZaIzmenu.id, { ...recenzijaZaIzmenu, ocena, tekst });
        setRecenzije(recenzije.map((recenzija) => (recenzija.id === izmenjena.id ? izmenjena : recenzija)));
      } else {
        const nova = await kreiraj("/recenzije", {
          knjigaId: knjiga.id,
          korisnikId: korisnik.id,
          ocena,
          tekst,
          datum: new Date().toISOString()
        });
        setRecenzije([...recenzije, nova]);
        setKorisnici([...korisnici, korisnik]);
      }
      setRecenzijaZaIzmenu(null);
      setPorukaRecenzija(null);
    } catch (e) {
      setPorukaRecenzija(greska(e.message));
    }
  }

  async function obrisiRecenziju(recenzijaId) {
    if (!confirm("Da li ste sigurni da želite da obrišete recenziju?")) {
      return;
    }
    try {
      await obrisi("/recenzije/" + recenzijaId);
      setRecenzije(recenzije.filter((recenzija) => recenzija.id !== recenzijaId));
      setRecenzijaZaIzmenu(null);
    } catch (e) {
      setPoruka(greska(e.message));
    }
  }

  function otkaziIzmenu() {
    setRecenzijaZaIzmenu(null);
    setPorukaRecenzija(null);
  }

  if (!knjiga) {
    return (
      <>
        <Poruka poruka={poruka} />
        {!poruka && <p className="prazno">Učitavanje...</p>}
      </>
    );
  }

  const vecOcenio = korisnik && recenzije.some((recenzija) => recenzija.korisnikId === korisnik.id);

  return (
    <>
      <Poruka poruka={poruka} />
      <p>
        <a href="/katalog">← Nazad na katalog</a>
      </p>

      <DetaljiKnjige knjiga={knjiga} autor={autor} zanr={zanr} recenzije={recenzije} korisnik={korisnik} dodajUKorpu={dodajUKorpu} />

      <ListaRecenzija
        recenzije={recenzije}
        korisnici={korisnici}
        korisnik={korisnik}
        zapocniIzmenu={setRecenzijaZaIzmenu}
        obrisiRecenziju={obrisiRecenziju}
      />

      {korisnik && (!vecOcenio || recenzijaZaIzmenu) && (
        <RecenzijaForma
          recenzijaZaIzmenu={recenzijaZaIzmenu}
          poruka={porukaRecenzija}
          setPoruka={setPorukaRecenzija}
          sacuvajRecenziju={sacuvajRecenziju}
          otkaziIzmenu={otkaziIzmenu}
        />
      )}

      {!korisnik && (
        <p className="kartica">
          <a href="/prijava">Prijavite se</a> da biste kupili knjigu i napisali recenziju.
        </p>
      )}
    </>
  );
}

export default Knjiga;
