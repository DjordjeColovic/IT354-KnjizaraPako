import { useState } from "react";
import Tabela from "./Tabela.jsx";
import { imeAutora, greska } from "../pomocne.js";
import { kreiraj, izmeni, obrisi } from "../api.js";

const PRAZAN_AUTOR = { ime: "", prezime: "", zemlja: "", biografija: "" };

function AdminAutori({ podaci, izvrsi, setPoruka }) {
  const [obrazac, setObrazac] = useState(PRAZAN_AUTOR);
  const [autorZaIzmenu, setAutorZaIzmenu] = useState(null);

  function promeniPolje(dogadjaj) {
    setObrazac({ ...obrazac, [dogadjaj.target.name]: dogadjaj.target.value });
  }

  function resetujFormu() {
    setAutorZaIzmenu(null);
    setObrazac(PRAZAN_AUTOR);
  }

  function zapocniIzmenu(autor) {
    setAutorZaIzmenu(autor);
    setObrazac({ ime: autor.ime, prezime: autor.prezime, zemlja: autor.zemlja, biografija: autor.biografija });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function sacuvaj(dogadjaj) {
    dogadjaj.preventDefault();
    const autor = {
      ime: obrazac.ime.trim(),
      prezime: obrazac.prezime.trim(),
      zemlja: obrazac.zemlja.trim(),
      biografija: obrazac.biografija.trim()
    };
    if (!autor.ime || !autor.prezime || !autor.zemlja) {
      setPoruka(greska("Unesite ime, prezime i zemlju autora."));
      return;
    }
    if (autorZaIzmenu) {
      const id = autorZaIzmenu.id;
      izvrsi(() => izmeni("/autori/" + id, { id, ...autor }), "Autor je izmenjen.");
    } else {
      izvrsi(() => kreiraj("/autori", autor), "Autor je dodat.");
    }
    resetujFormu();
  }

  function obrisiAutora(id) {
    if (podaci.knjige.some((knjiga) => knjiga.autorId === id)) {
      setPoruka(greska("Autor ima knjige u ponudi i ne može da se obriše."));
      return;
    }
    if (!confirm("Obrisati autora?")) {
      return;
    }
    izvrsi(() => obrisi("/autori/" + id), "Autor je obrisan.");
  }

  const redovi = podaci.autori.map((autor) => (
    <tr key={autor.id}>
      <td>{imeAutora(autor)}</td>
      <td>{autor.zemlja}</td>
      <td>{podaci.knjige.filter((knjiga) => knjiga.autorId === autor.id).length}</td>
      <td className="akcije">
        <button type="button" className="dugme dugme-svetlo dugme-malo" onClick={() => zapocniIzmenu(autor)}>Izmeni</button>
        <button type="button" className="dugme dugme-opasno dugme-malo" onClick={() => obrisiAutora(autor.id)}>Obriši</button>
      </td>
    </tr>
  ));

  return (
    <section>
      <div className="kartica">
        <h2>{autorZaIzmenu ? "Izmena autora" : "Novi autor"}</h2>
        <form onSubmit={sacuvaj} noValidate>
          <div className="polja-red">
            <div className="polje">
              <label htmlFor="autor-ime">Ime</label>
              <input type="text" id="autor-ime" name="ime" value={obrazac.ime} onChange={promeniPolje} />
            </div>
            <div className="polje">
              <label htmlFor="autor-prezime">Prezime</label>
              <input type="text" id="autor-prezime" name="prezime" value={obrazac.prezime} onChange={promeniPolje} />
            </div>
          </div>
          <div className="polje">
            <label htmlFor="autor-zemlja">Zemlja</label>
            <input type="text" id="autor-zemlja" name="zemlja" value={obrazac.zemlja} onChange={promeniPolje} />
          </div>
          <div className="polje">
            <label htmlFor="autor-biografija">Biografija</label>
            <textarea id="autor-biografija" name="biografija" value={obrazac.biografija} onChange={promeniPolje} />
          </div>
          <div className="obrazac-dno">
            <button type="submit" className="dugme">{autorZaIzmenu ? "Sačuvaj izmene" : "Dodaj autora"}</button>
            {autorZaIzmenu && (
              <button type="button" className="dugme dugme-svetlo" onClick={resetujFormu}>Otkaži</button>
            )}
          </div>
        </form>
      </div>
      <div className="kartica tabela-omotac">
        <Tabela zaglavlja={["Autor", "Zemlja", "Knjiga", ""]} redovi={redovi} tekstPrazno="Nema autora." />
      </div>
    </section>
  );
}

export default AdminAutori;
