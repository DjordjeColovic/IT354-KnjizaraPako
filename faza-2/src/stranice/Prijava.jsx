import { useState } from "react";
import Poruka from "../komponente/Poruka.jsx";
import { ucitaj } from "../api.js";
import { PORUKE, porukaIzAdrese, greska } from "../pomocne.js";

function Prijava({ prijavi, zasticenaStranica }) {
  const [email, setEmail] = useState("");
  const [lozinka, setLozinka] = useState("");
  const [poruka, setPoruka] = useState(zasticenaStranica ? PORUKE.prijava : porukaIzAdrese());

  async function posalji(dogadjaj) {
    dogadjaj.preventDefault();
    const adresa = email.trim().toLowerCase();
    if (adresa === "" || lozinka === "") {
      setPoruka(greska("Unesite email adresu i lozinku."));
      return;
    }
    try {
      const korisnici = await ucitaj("/korisnici?email=" + encodeURIComponent(adresa));
      const korisnik = korisnici[0];
      if (!korisnik || korisnik.lozinka !== lozinka) {
        setPoruka(greska("Pogrešna email adresa ili lozinka."));
        return;
      }
      prijavi(korisnik);
    } catch (e) {
      setPoruka(greska(e.message));
    }
  }

  return (
    <div className="obrazac">
      <Poruka poruka={poruka} />
      <div className="kartica">
        <h1>Prijava</h1>
        <form onSubmit={posalji} noValidate>
          <div className="polje">
            <label htmlFor="email">Email adresa</label>
            <input type="email" id="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="polje">
            <label htmlFor="lozinka">Lozinka</label>
            <input type="password" id="lozinka" autoComplete="current-password" value={lozinka} onChange={(e) => setLozinka(e.target.value)} />
          </div>
          <div className="obrazac-dno">
            <button type="submit" className="dugme">Prijavi se</button>
            <span>
              Nemate nalog? <a href="/registracija">Registrujte se</a>
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Prijava;
