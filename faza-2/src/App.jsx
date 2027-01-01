import { useState } from "react";
import { Routes, Route } from "react-router";
import Zaglavlje from "./komponente/Zaglavlje.jsx";
import Preusmeri from "./komponente/Preusmeri.jsx";
import Pocetna from "./stranice/Pocetna.jsx";
import Katalog from "./stranice/Katalog.jsx";
import Knjiga from "./stranice/Knjiga.jsx";
import Prijava from "./stranice/Prijava.jsx";
import Registracija from "./stranice/Registracija.jsx";
import Korpa from "./stranice/Korpa.jsx";
import Porucivanje from "./stranice/Porucivanje.jsx";
import MojePorudzbine from "./stranice/MojePorudzbine.jsx";
import Admin from "./stranice/Admin.jsx";
import Zabranjeno from "./stranice/Zabranjeno.jsx";
import NePostoji from "./stranice/NePostoji.jsx";
import { ucitajKorisnika, sacuvajKorisnika, obrisiKorisnika, ucitajKorpu, sacuvajKorpu } from "./sesija.js";

function App() {
  const [korisnik, setKorisnik] = useState(ucitajKorisnika());
  const [korpa, setKorpa] = useState(ucitajKorpu(ucitajKorisnika()));

  function prijavi(podaci) {
    const { lozinka, ...bezLozinke } = podaci;
    sacuvajKorisnika(bezLozinke);
    setKorisnik(bezLozinke);
    setKorpa(ucitajKorpu(bezLozinke));
  }

  function odjavi() {
    obrisiKorisnika();
    window.location.href = "/?poruka=odjava";
  }

  function postaviKorpu(novaKorpa) {
    sacuvajKorpu(korisnik, novaKorpa);
    setKorpa(novaKorpa);
  }

  function dodajUKorpu(knjigaId, kolicina, naStanju) {
    const trenutnaKorpa = ucitajKorpu(korisnik);
    const postojeca = trenutnaKorpa.find((stavka) => stavka.knjigaId === knjigaId);
    const vecUKorpi = postojeca ? postojeca.kolicina : 0;
    if (vecUKorpi + kolicina > naStanju) {
      return false;
    }
    if (postojeca) {
      postaviKorpu(trenutnaKorpa.map((stavka) => (stavka.knjigaId === knjigaId ? { ...stavka, kolicina: stavka.kolicina + kolicina } : stavka)));
    } else {
      postaviKorpu([...trenutnaKorpa, { knjigaId, kolicina }]);
    }
    return true;
  }

  function promeniKolicinu(knjigaId, kolicina) {
    postaviKorpu(ucitajKorpu(korisnik).map((stavka) => (stavka.knjigaId === knjigaId ? { ...stavka, kolicina } : stavka)));
  }

  function ukloniIzKorpe(knjigaId) {
    postaviKorpu(ucitajKorpu(korisnik).filter((stavka) => stavka.knjigaId !== knjigaId));
  }

  function isprazniKorpu() {
    postaviKorpu([]);
  }

  const brojUKorpi = korpa.reduce((zbir, stavka) => zbir + stavka.kolicina, 0);

  function samoZaGoste(stranica) {
    if (korisnik) {
      return <Preusmeri adresa={korisnik.uloga === "admin" ? "/admin" : "/katalog"} />;
    }
    return stranica;
  }

  function samoZaPrijavljene(stranica) {
    if (!korisnik) {
      return <Prijava prijavi={prijavi} zasticenaStranica={true} />;
    }
    return stranica;
  }

  function samoZaAdmina(stranica) {
    if (!korisnik) {
      return <Prijava prijavi={prijavi} zasticenaStranica={true} />;
    }
    if (korisnik.uloga !== "admin") {
      return <Zabranjeno />;
    }
    return stranica;
  }

  return (
    <>
      <Zaglavlje korisnik={korisnik} brojUKorpi={brojUKorpi} odjavi={odjavi} />
      <main>
        <Routes>
          <Route path="/" element={<Pocetna />} />
          <Route path="/katalog" element={<Katalog />} />
          <Route path="/knjiga/:id" element={<Knjiga korisnik={korisnik} dodajUKorpu={dodajUKorpu} />} />
          <Route path="/prijava" element={samoZaGoste(<Prijava prijavi={prijavi} zasticenaStranica={false} />)} />
          <Route path="/registracija" element={samoZaGoste(<Registracija />)} />
          <Route
            path="/korpa"
            element={samoZaPrijavljene(
              <Korpa korpa={korpa} postaviKorpu={postaviKorpu} promeniKolicinu={promeniKolicinu} ukloniIzKorpe={ukloniIzKorpe} />
            )}
          />
          <Route
            path="/porucivanje"
            element={samoZaPrijavljene(<Porucivanje korisnik={korisnik} korpa={korpa} isprazniKorpu={isprazniKorpu} />)}
          />
          <Route path="/moje-porudzbine" element={samoZaPrijavljene(<MojePorudzbine korisnik={korisnik} />)} />
          <Route path="/admin" element={samoZaAdmina(<Admin korisnik={korisnik} />)} />
          <Route path="*" element={<NePostoji />} />
        </Routes>
      </main>
      <footer className="podnozje">Pako knjižara · IT354 Veb sistemi 1 · 2026</footer>
    </>
  );
}

export default App;
