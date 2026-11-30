function Zaglavlje({ korisnik, brojUKorpi, odjavi }) {
  const putanja = window.location.pathname;

  function klasaLinka(adresa) {
    const aktivan = adresa === "/" ? putanja === "/" : putanja.startsWith(adresa);
    return aktivan ? "aktivan" : "";
  }

  return (
    <header className="zaglavlje">
      <div className="zaglavlje-sadrzaj">
        <a href="/" className="logo">
          Pak<span>o</span>
        </a>
        <nav className="meni">
          <a href="/" className={klasaLinka("/")}>Početna</a>
          <a href="/katalog" className={putanja.startsWith("/knjiga") ? "aktivan" : klasaLinka("/katalog")}>Katalog</a>
          {korisnik && (
            <a href="/korpa" className={putanja === "/porucivanje" ? "aktivan" : klasaLinka("/korpa")}>
              Korpa <span className="broj-korpa">{brojUKorpi}</span>
            </a>
          )}
          {korisnik && (
            <a href="/moje-porudzbine" className={klasaLinka("/moje-porudzbine")}>Moje porudžbine</a>
          )}
          {korisnik && korisnik.uloga === "admin" && (
            <a href="/admin" className={klasaLinka("/admin")}>Admin panel</a>
          )}
        </nav>
        <div className="korisnik-info">
          {korisnik ? (
            <>
              <span>Zdravo, {korisnik.ime}</span>
              <button type="button" className="dugme dugme-svetlo dugme-malo" onClick={odjavi}>Odjava</button>
            </>
          ) : (
            <>
              <a href="/prijava" className="dugme dugme-svetlo dugme-malo">Prijava</a>
              <a href="/registracija" className="dugme dugme-malo">Registracija</a>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Zaglavlje;
