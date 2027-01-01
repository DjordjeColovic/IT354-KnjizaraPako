import { useContext } from "react";
import { PakoKontekst } from "../kontekst/PakoKontekst.jsx";
import { dugme } from "../stilovi.js";

function Zaglavlje() {
  const { korisnik, brojUKorpi, odjavi } = useContext(PakoKontekst);
  const putanja = window.location.pathname;

  function aktivan(adresa) {
    return adresa === "/" ? putanja === "/" : putanja.startsWith(adresa);
  }

  function klasaLinka(oznacen) {
    return "rounded-lg px-3 py-1.5 hover:bg-teal-900" + (oznacen ? " bg-teal-900" : "");
  }

  return (
    <header className="bg-teal-800 text-white">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-3 px-5 py-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <a href="/" className="font-serif text-3xl font-bold tracking-wide">
          Pak<span className="text-orange-400">o</span>
        </a>
        <nav className="flex flex-wrap items-center gap-1.5">
          <a href="/" className={klasaLinka(aktivan("/"))}>Početna</a>
          <a href="/katalog" className={klasaLinka(aktivan("/katalog") || aktivan("/knjiga"))}>Katalog</a>
          {korisnik && (
            <a href="/korpa" className={klasaLinka(aktivan("/korpa") || aktivan("/porucivanje"))}>
              Korpa <span className="ml-1 inline-block min-w-5 rounded-full bg-orange-500 px-1.5 text-center text-xs leading-5">{brojUKorpi}</span>
            </a>
          )}
          {korisnik && (
            <a href="/moje-porudzbine" className={klasaLinka(aktivan("/moje-porudzbine"))}>Moje porudžbine</a>
          )}
          {korisnik && korisnik.uloga === "admin" && (
            <a href="/admin" className={klasaLinka(aktivan("/admin"))}>Admin panel</a>
          )}
        </nav>
        <div className="flex items-center gap-2.5 text-sm">
          {korisnik ? (
            <>
              <span>Zdravo, {korisnik.ime}</span>
              <button type="button" className={dugme("zaglavlje", true)} onClick={odjavi}>Odjava</button>
            </>
          ) : (
            <>
              <a href="/prijava" className={dugme("zaglavlje", true)}>Prijava</a>
              <a href="/registracija" className={dugme("glavno", true)}>Registracija</a>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Zaglavlje;
