import { createContext, useState } from "react";
import { ucitajKorisnika, sacuvajKorisnika, obrisiKorisnika, ucitajKorpu, sacuvajKorpu } from "../sesija.js";

export const PakoKontekst = createContext(null);

export function PakoProvider({ children }) {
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

  return (
    <PakoKontekst.Provider
      value={{ korisnik, prijavi, odjavi, korpa, brojUKorpi, postaviKorpu, dodajUKorpu, promeniKolicinu, ukloniIzKorpe, isprazniKorpu }}
    >
      {children}
    </PakoKontekst.Provider>
  );
}
