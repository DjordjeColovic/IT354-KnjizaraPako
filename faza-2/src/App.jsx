import { useState } from "react";
import { Routes, Route } from "react-router";
import Zaglavlje from "./komponente/Zaglavlje.jsx";
import NePostoji from "./stranice/NePostoji.jsx";
import { ucitajKorisnika, obrisiKorisnika, ucitajKorpu } from "./sesija.js";

function App() {
  const [korisnik] = useState(ucitajKorisnika());
  const [korpa] = useState(ucitajKorpu(ucitajKorisnika()));

  function odjavi() {
    obrisiKorisnika();
    window.location.href = "/?poruka=odjava";
  }

  const brojUKorpi = korpa.reduce((zbir, stavka) => zbir + stavka.kolicina, 0);

  return (
    <>
      <Zaglavlje korisnik={korisnik} brojUKorpi={brojUKorpi} odjavi={odjavi} />
      <main>
        <Routes>
          <Route path="/" element={<h1>Dobro došli u Pako knjižaru</h1>} />
          <Route path="*" element={<NePostoji />} />
        </Routes>
      </main>
      <footer className="podnozje">Pako knjižara · IT354 Veb sistemi 1 · 2026</footer>
    </>
  );
}

export default App;
