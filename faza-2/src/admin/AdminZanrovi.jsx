import { useState } from "react";
import Tabela from "./Tabela.jsx";
import { greska } from "../pomocne.js";
import { kreiraj, izmeni, obrisi } from "../api.js";

const PRAZAN_ZANR = { naziv: "", opis: "" };

function AdminZanrovi({ podaci, izvrsi, setPoruka }) {
  const [obrazac, setObrazac] = useState(PRAZAN_ZANR);
  const [zanrZaIzmenu, setZanrZaIzmenu] = useState(null);

  function promeniPolje(dogadjaj) {
    setObrazac({ ...obrazac, [dogadjaj.target.name]: dogadjaj.target.value });
  }

  function resetujFormu() {
    setZanrZaIzmenu(null);
    setObrazac(PRAZAN_ZANR);
  }

  function zapocniIzmenu(zanr) {
    setZanrZaIzmenu(zanr);
    setObrazac({ naziv: zanr.naziv, opis: zanr.opis });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function sacuvaj(dogadjaj) {
    dogadjaj.preventDefault();
    const zanr = { naziv: obrazac.naziv.trim(), opis: obrazac.opis.trim() };
    if (!zanr.naziv) {
      setPoruka(greska("Unesite naziv žanra."));
      return;
    }
    const isti = podaci.zanrovi.find((element) => element.naziv.toLowerCase() === zanr.naziv.toLowerCase());
    if (isti && (!zanrZaIzmenu || isti.id !== zanrZaIzmenu.id)) {
      setPoruka(greska("Žanr sa tim nazivom već postoji."));
      return;
    }
    if (zanrZaIzmenu) {
      const id = zanrZaIzmenu.id;
      izvrsi(() => izmeni("/zanrovi/" + id, { id, ...zanr }), "Žanr je izmenjen.");
    } else {
      izvrsi(() => kreiraj("/zanrovi", zanr), "Žanr je dodat.");
    }
    resetujFormu();
  }

  function obrisiZanr(id) {
    if (podaci.knjige.some((knjiga) => knjiga.zanrId === id)) {
      setPoruka(greska("Žanr sadrži knjige i ne može da se obriše."));
      return;
    }
    if (!confirm("Obrisati žanr?")) {
      return;
    }
    izvrsi(() => obrisi("/zanrovi/" + id), "Žanr je obrisan.");
  }

  const redovi = podaci.zanrovi.map((zanr) => (
    <tr key={zanr.id}>
      <td>{zanr.naziv}</td>
      <td>{zanr.opis}</td>
      <td>{podaci.knjige.filter((knjiga) => knjiga.zanrId === zanr.id).length}</td>
      <td className="akcije">
        <button type="button" className="dugme dugme-svetlo dugme-malo" onClick={() => zapocniIzmenu(zanr)}>Izmeni</button>
        <button type="button" className="dugme dugme-opasno dugme-malo" onClick={() => obrisiZanr(zanr.id)}>Obriši</button>
      </td>
    </tr>
  ));

  return (
    <section>
      <div className="kartica">
        <h2>{zanrZaIzmenu ? "Izmena žanra" : "Novi žanr"}</h2>
        <form onSubmit={sacuvaj} noValidate>
          <div className="polje">
            <label htmlFor="zanr-naziv">Naziv</label>
            <input type="text" id="zanr-naziv" name="naziv" value={obrazac.naziv} onChange={promeniPolje} />
          </div>
          <div className="polje">
            <label htmlFor="zanr-opis">Opis</label>
            <textarea id="zanr-opis" name="opis" value={obrazac.opis} onChange={promeniPolje} />
          </div>
          <div className="obrazac-dno">
            <button type="submit" className="dugme">{zanrZaIzmenu ? "Sačuvaj izmene" : "Dodaj žanr"}</button>
            {zanrZaIzmenu && (
              <button type="button" className="dugme dugme-svetlo" onClick={resetujFormu}>Otkaži</button>
            )}
          </div>
        </form>
      </div>
      <div className="kartica tabela-omotac">
        <Tabela zaglavlja={["Naziv", "Opis", "Knjiga", ""]} redovi={redovi} tekstPrazno="Nema žanrova." />
      </div>
    </section>
  );
}

export default AdminZanrovi;
