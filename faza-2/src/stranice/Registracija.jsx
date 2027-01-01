import { useState } from "react";
import Poruka from "../komponente/Poruka.jsx";
import { ucitaj, kreiraj } from "../api.js";
import { greska, EMAIL_REGEX, TELEFON_REGEX } from "../pomocne.js";

const PRAZAN_OBRAZAC = {
  ime: "",
  prezime: "",
  email: "",
  telefon: "",
  adresa: "",
  grad: "",
  lozinka: "",
  potvrda: ""
};

function proveriRegistraciju(podaci) {
  if (!podaci.ime || !podaci.prezime || !podaci.email || !podaci.adresa || !podaci.grad || !podaci.telefon) {
    return "Popunite sva polja.";
  }
  if (!EMAIL_REGEX.test(podaci.email)) {
    return "Email adresa nije ispravna.";
  }
  if (!TELEFON_REGEX.test(podaci.telefon)) {
    return "Telefon mora da počinje sa 06 i da ima 9 ili 10 cifara.";
  }
  if (podaci.lozinka.length < 6) {
    return "Lozinka mora da ima najmanje 6 karaktera.";
  }
  if (podaci.lozinka !== podaci.potvrda) {
    return "Lozinke se ne poklapaju.";
  }
  return "";
}

function Registracija() {
  const [obrazac, setObrazac] = useState(PRAZAN_OBRAZAC);
  const [slanje, setSlanje] = useState(false);
  const [poruka, setPoruka] = useState(null);

  function promeniPolje(dogadjaj) {
    setObrazac({ ...obrazac, [dogadjaj.target.name]: dogadjaj.target.value });
  }

  async function posalji(dogadjaj) {
    dogadjaj.preventDefault();
    const podaci = {
      ime: obrazac.ime.trim(),
      prezime: obrazac.prezime.trim(),
      email: obrazac.email.trim().toLowerCase(),
      telefon: obrazac.telefon.replace(/\s/g, ""),
      adresa: obrazac.adresa.trim(),
      grad: obrazac.grad.trim(),
      lozinka: obrazac.lozinka,
      potvrda: obrazac.potvrda
    };
    const greskaUnosa = proveriRegistraciju(podaci);
    if (greskaUnosa) {
      setPoruka(greska(greskaUnosa));
      return;
    }
    setSlanje(true);
    try {
      const postojeci = await ucitaj("/korisnici?email=" + encodeURIComponent(podaci.email));
      if (postojeci.length > 0) {
        setPoruka(greska("Nalog sa ovom email adresom već postoji."));
        return;
      }
      const { potvrda, ...noviKorisnik } = podaci;
      await kreiraj("/korisnici", {
        ...noviKorisnik,
        uloga: "kupac",
        datumRegistracije: new Date().toISOString()
      });
      window.location.href = "/prijava?poruka=registracija";
    } catch (e) {
      setPoruka(greska(e.message));
    } finally {
      setSlanje(false);
    }
  }

  return (
    <div className="obrazac">
      <Poruka poruka={poruka} />
      <div className="kartica">
        <h1>Registracija</h1>
        <form onSubmit={posalji} noValidate>
          <div className="polja-red">
            <div className="polje">
              <label htmlFor="ime">Ime</label>
              <input type="text" id="ime" name="ime" autoComplete="given-name" value={obrazac.ime} onChange={promeniPolje} />
            </div>
            <div className="polje">
              <label htmlFor="prezime">Prezime</label>
              <input type="text" id="prezime" name="prezime" autoComplete="family-name" value={obrazac.prezime} onChange={promeniPolje} />
            </div>
          </div>
          <div className="polje">
            <label htmlFor="email">Email adresa</label>
            <input type="email" id="email" name="email" autoComplete="email" value={obrazac.email} onChange={promeniPolje} />
          </div>
          <div className="polje">
            <label htmlFor="telefon">Telefon</label>
            <input type="tel" id="telefon" name="telefon" placeholder="06xxxxxxxx" autoComplete="tel" value={obrazac.telefon} onChange={promeniPolje} />
          </div>
          <div className="polja-red">
            <div className="polje">
              <label htmlFor="adresa">Adresa</label>
              <input type="text" id="adresa" name="adresa" autoComplete="street-address" value={obrazac.adresa} onChange={promeniPolje} />
            </div>
            <div className="polje">
              <label htmlFor="grad">Grad</label>
              <input type="text" id="grad" name="grad" autoComplete="address-level2" value={obrazac.grad} onChange={promeniPolje} />
            </div>
          </div>
          <div className="polje">
            <label htmlFor="lozinka">Lozinka</label>
            <input type="password" id="lozinka" name="lozinka" autoComplete="new-password" value={obrazac.lozinka} onChange={promeniPolje} />
          </div>
          <div className="polje">
            <label htmlFor="potvrda">Potvrda lozinke</label>
            <input type="password" id="potvrda" name="potvrda" autoComplete="new-password" value={obrazac.potvrda} onChange={promeniPolje} />
          </div>
          <div className="obrazac-dno">
            <button type="submit" className="dugme" disabled={slanje}>Napravi nalog</button>
            <span>
              Već imate nalog? <a href="/prijava">Prijavite se</a>
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Registracija;
