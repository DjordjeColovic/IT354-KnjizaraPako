import { useState, useEffect } from "react";
import Poruka from "../komponente/Poruka.jsx";
import ZbirKorpe from "../komponente/ZbirKorpe.jsx";
import Preusmeri from "../komponente/Preusmeri.jsx";
import { ucitaj, kreiraj, promeni } from "../api.js";
import { greska, formatCena, izracunajDostavu, upitPoId, POSTANSKI_REGEX, TELEFON_REGEX } from "../pomocne.js";

function proveriPodatke(podaci) {
  if (!podaci.adresa || !podaci.grad || !podaci.postanskiBroj || !podaci.telefon) {
    return "Popunite sva polja za dostavu.";
  }
  if (!POSTANSKI_REGEX.test(podaci.postanskiBroj)) {
    return "Poštanski broj mora da ima tačno 5 cifara.";
  }
  if (!TELEFON_REGEX.test(podaci.telefon)) {
    return "Telefon mora da počinje sa 06 i da ima 9 ili 10 cifara.";
  }
  return "";
}

function Porucivanje({ korisnik, korpa, isprazniKorpu }) {
  const [knjige, setKnjige] = useState([]);
  const [adresa, setAdresa] = useState(korisnik.adresa || "");
  const [grad, setGrad] = useState(korisnik.grad || "");
  const [postanskiBroj, setPostanskiBroj] = useState("");
  const [telefon, setTelefon] = useState(korisnik.telefon || "");
  const [slanje, setSlanje] = useState(false);
  const [poruka, setPoruka] = useState(null);

  function ucitajKnjigeIzKorpe() {
    return ucitaj("/knjige?" + upitPoId("id", korpa.map((stavka) => stavka.knjigaId)));
  }

  useEffect(() => {
    async function ucitajKnjige() {
      try {
        setKnjige(await ucitajKnjigeIzKorpe());
      } catch (e) {
        setPoruka(greska(e.message));
      }
    }
    ucitajKnjige();
  }, []);

  if (korpa.length === 0 && !slanje) {
    return <Preusmeri adresa="/korpa" />;
  }

  function izracunajIznose(spisakKnjiga) {
    const medjuzbir = korpa.reduce((zbir, stavka) => {
      const knjiga = spisakKnjiga.find((element) => element.id === stavka.knjigaId);
      return knjiga ? zbir + knjiga.cena * stavka.kolicina : zbir;
    }, 0);
    const dostava = izracunajDostavu(medjuzbir);
    return { medjuzbir, dostava, ukupno: medjuzbir + dostava };
  }

  async function poruci(dogadjaj) {
    dogadjaj.preventDefault();
    const podaci = {
      adresa: adresa.trim(),
      grad: grad.trim(),
      postanskiBroj: postanskiBroj.trim(),
      telefon: telefon.replace(/\s/g, "")
    };
    const greskaUnosa = proveriPodatke(podaci);
    if (greskaUnosa) {
      setPoruka(greska(greskaUnosa));
      return;
    }

    setSlanje(true);
    try {
      const trenutneKnjige = await ucitajKnjigeIzKorpe();
      for (const stavka of korpa) {
        const knjiga = trenutneKnjige.find((element) => element.id === stavka.knjigaId);
        if (!knjiga || knjiga.naStanju < stavka.kolicina) {
          setPoruka(greska("Neke knjige više nisu dostupne u traženoj količini. Proverite korpu."));
          setSlanje(false);
          return;
        }
      }

      const iznosi = izracunajIznose(trenutneKnjige);
      const porudzbina = await kreiraj("/porudzbine", {
        korisnikId: korisnik.id,
        datum: new Date().toISOString(),
        status: "nova",
        ...podaci,
        dostava: iznosi.dostava,
        ukupno: iznosi.ukupno
      });

      const zahtevi = [];
      for (const stavka of korpa) {
        const knjiga = trenutneKnjige.find((element) => element.id === stavka.knjigaId);
        zahtevi.push(kreiraj("/stavke", {
          porudzbinaId: porudzbina.id,
          knjigaId: knjiga.id,
          kolicina: stavka.kolicina,
          cena: knjiga.cena
        }));
        zahtevi.push(promeni("/knjige/" + knjiga.id, { naStanju: knjiga.naStanju - stavka.kolicina }));
      }
      await Promise.all(zahtevi);

      isprazniKorpu();
      window.location.href = "/moje-porudzbine?poruka=poruceno";
    } catch (e) {
      setPoruka(greska(e.message));
      setSlanje(false);
    }
  }

  const iznosi = izracunajIznose(knjige);

  return (
    <>
      <Poruka poruka={poruka} />
      <h1>Poručivanje</h1>

      <div className="korpa-raspored">
        <section className="kartica">
          <h2>Podaci za dostavu</h2>
          <form onSubmit={poruci} noValidate>
            <div className="polje">
              <label htmlFor="adresa">Adresa</label>
              <input type="text" id="adresa" autoComplete="street-address" value={adresa} onChange={(e) => setAdresa(e.target.value)} />
            </div>
            <div className="polja-red">
              <div className="polje">
                <label htmlFor="grad">Grad</label>
                <input type="text" id="grad" autoComplete="address-level2" value={grad} onChange={(e) => setGrad(e.target.value)} />
              </div>
              <div className="polje">
                <label htmlFor="postanski-broj">Poštanski broj</label>
                <input type="text" id="postanski-broj" maxLength="5" autoComplete="postal-code" value={postanskiBroj} onChange={(e) => setPostanskiBroj(e.target.value)} />
              </div>
            </div>
            <div className="polje">
              <label htmlFor="telefon">Telefon</label>
              <input type="tel" id="telefon" autoComplete="tel" value={telefon} onChange={(e) => setTelefon(e.target.value)} />
            </div>
            <div className="obrazac-dno">
              <button type="submit" className="dugme" disabled={slanje}>
                {slanje ? "Slanje..." : "Potvrdi porudžbinu"}
              </button>
              <a href="/korpa">Nazad na korpu</a>
            </div>
          </form>
        </section>

        <aside className="kartica">
          <h2>Vaša porudžbina</h2>
          <ul className="porudzbina-stavke">
            {korpa.map((stavka) => {
              const knjiga = knjige.find((element) => element.id === stavka.knjigaId);
              if (!knjiga) {
                return null;
              }
              return (
                <li key={stavka.knjigaId}>
                  {knjiga.naslov} × {stavka.kolicina} – {formatCena(knjiga.cena * stavka.kolicina)}
                </li>
              );
            })}
          </ul>
          <ZbirKorpe medjuzbir={iznosi.medjuzbir} dostava={iznosi.dostava} />
          <p className="napomena">Plaćanje je pouzećem, prilikom preuzimanja paketa.</p>
        </aside>
      </div>
    </>
  );
}

export default Porucivanje;
