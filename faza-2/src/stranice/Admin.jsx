import { useState, useEffect } from "react";
import Poruka from "../komponente/Poruka.jsx";
import Pregled from "../admin/Pregled.jsx";
import AdminKnjige from "../admin/AdminKnjige.jsx";
import AdminAutori from "../admin/AdminAutori.jsx";
import AdminZanrovi from "../admin/AdminZanrovi.jsx";
import AdminPorudzbine from "../admin/AdminPorudzbine.jsx";
import AdminKorisnici from "../admin/AdminKorisnici.jsx";
import { ucitaj } from "../api.js";
import { greska, uspeh } from "../pomocne.js";

const TABOVI = [
  { naziv: "pregled", tekst: "Pregled" },
  { naziv: "knjige", tekst: "Knjige" },
  { naziv: "autori", tekst: "Autori" },
  { naziv: "zanrovi", tekst: "Žanrovi" },
  { naziv: "porudzbine", tekst: "Porudžbine" },
  { naziv: "korisnici", tekst: "Korisnici" }
];

function Admin({ korisnik }) {
  const [podaci, setPodaci] = useState({
    knjige: [],
    autori: [],
    zanrovi: [],
    porudzbine: [],
    stavke: [],
    korisnici: [],
    recenzije: []
  });
  const [aktivanTab, setAktivanTab] = useState("pregled");
  const [poruka, setPoruka] = useState(null);

  async function ucitajSve() {
    const [knjige, autori, zanrovi, porudzbine, stavke, korisnici, recenzije] = await Promise.all([
      ucitaj("/knjige"),
      ucitaj("/autori"),
      ucitaj("/zanrovi"),
      ucitaj("/porudzbine"),
      ucitaj("/stavke"),
      ucitaj("/korisnici"),
      ucitaj("/recenzije")
    ]);
    setPodaci({ knjige, autori, zanrovi, porudzbine, stavke, korisnici, recenzije });
  }

  useEffect(() => {
    ucitajSve().catch((e) => setPoruka(greska(e.message)));
  }, []);

  async function izvrsi(akcija, tekstUspeha) {
    try {
      await akcija();
      await ucitajSve();
      setPoruka(uspeh(tekstUspeha));
    } catch (e) {
      setPoruka(greska(e.message));
    }
  }

  function prikaziTab(naziv) {
    setAktivanTab(naziv);
    setPoruka(null);
  }

  return (
    <>
      <h1>Administratorski panel</h1>
      <Poruka poruka={poruka} />

      <nav className="tabovi">
        {TABOVI.map((tab) => (
          <button
            type="button"
            key={tab.naziv}
            className={tab.naziv === aktivanTab ? "tab aktivan" : "tab"}
            onClick={() => prikaziTab(tab.naziv)}
          >
            {tab.tekst}
          </button>
        ))}
      </nav>

      {aktivanTab === "pregled" && <Pregled podaci={podaci} />}
      {aktivanTab === "knjige" && <AdminKnjige podaci={podaci} izvrsi={izvrsi} setPoruka={setPoruka} />}
      {aktivanTab === "autori" && <AdminAutori podaci={podaci} izvrsi={izvrsi} setPoruka={setPoruka} />}
      {aktivanTab === "zanrovi" && <AdminZanrovi podaci={podaci} izvrsi={izvrsi} setPoruka={setPoruka} />}
      {aktivanTab === "porudzbine" && <AdminPorudzbine podaci={podaci} izvrsi={izvrsi} />}
      {aktivanTab === "korisnici" && <AdminKorisnici podaci={podaci} izvrsi={izvrsi} setPoruka={setPoruka} administrator={korisnik} />}
    </>
  );
}

export default Admin;
