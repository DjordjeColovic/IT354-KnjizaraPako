import { useState } from "react";
import { Routes, Route } from "react-router";
import Zaglavlje from "./komponente/Zaglavlje.jsx";
import Preusmeri from "./komponente/Preusmeri.jsx";
import Pocetna from "./stranice/Pocetna.jsx";
import Katalog from "./stranice/Katalog.jsx";
import Prijava from "./stranice/Prijava.jsx";
import Registracija from "./stranice/Registracija.jsx";
import NePostoji from "./stranice/NePostoji.jsx";
import { ucitajKorisnika, sacuvajKorisnika, obrisiKorisnika, ucitajKorpu } from "./sesija.js";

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

  const brojUKorpi = korpa.reduce((zbir, stavka) => zbir + stavka.kolicina, 0);

  function samoZaGoste(stranica) {
    if (korisnik) {
      return <Preusmeri adresa={korisnik.uloga === "admin" ? "/admin" : "/katalog"} />;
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
          <Route path="/prijava" element={samoZaGoste(<Prijava prijavi={prijavi} zasticenaStranica={false} />)} />
          <Route path="/registracija" element={samoZaGoste(<Registracija />)} />
          <Route path="*" element={<NePostoji />} />
        </Routes>
      </main>
      <footer className="podnozje">Pako knjižara · IT354 Veb sistemi 1 · 2026</footer>
    </>
  );
}

export default App;
