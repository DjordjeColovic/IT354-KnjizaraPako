import { useState } from "react";
import Tabela from "./Tabela.jsx";
import { formatCena, imeAutora, greska } from "../pomocne.js";
import { ucitaj, kreiraj, izmeni, obrisi } from "../api.js";

const PRAZNA_KNJIGA = {
  naslov: "",
  autorId: "",
  zanrId: "",
  cena: "",
  naStanju: "",
  godina: "",
  brojStrana: "",
  povez: "mek",
  boja: "#2f5d50",
  opis: ""
};

function proveriKnjigu(knjiga) {
  const trenutnaGodina = new Date().getFullYear();
  if (!knjiga.naslov || !knjiga.opis) {
    return "Unesite naslov i opis knjige.";
  }
  if (!knjiga.autorId || !knjiga.zanrId) {
    return "Izaberite autora i žanr.";
  }
  if (!Number.isInteger(knjiga.cena) || knjiga.cena < 1) {
    return "Cena mora biti ceo broj veći od nule.";
  }
  if (!Number.isInteger(knjiga.naStanju) || knjiga.naStanju < 0) {
    return "Stanje mora biti ceo broj, nula ili veći.";
  }
  if (!Number.isInteger(knjiga.godina) || knjiga.godina < 1000 || knjiga.godina > trenutnaGodina) {
    return "Godina mora biti između 1000 i " + trenutnaGodina + ".";
  }
  if (!Number.isInteger(knjiga.brojStrana) || knjiga.brojStrana < 1) {
    return "Broj strana mora biti ceo broj veći od nule.";
  }
  return "";
}

function AdminKnjige({ podaci, izvrsi, setPoruka }) {
  const [obrazac, setObrazac] = useState(PRAZNA_KNJIGA);
  const [knjigaZaIzmenu, setKnjigaZaIzmenu] = useState(null);

  function promeniPolje(dogadjaj) {
    setObrazac({ ...obrazac, [dogadjaj.target.name]: dogadjaj.target.value });
  }

  function resetujFormu() {
    setKnjigaZaIzmenu(null);
    setObrazac(PRAZNA_KNJIGA);
  }

  function zapocniIzmenu(knjiga) {
    setKnjigaZaIzmenu(knjiga);
    setObrazac({
      naslov: knjiga.naslov,
      autorId: String(knjiga.autorId),
      zanrId: String(knjiga.zanrId),
      cena: String(knjiga.cena),
      naStanju: String(knjiga.naStanju),
      godina: String(knjiga.godina),
      brojStrana: String(knjiga.brojStrana),
      povez: knjiga.povez,
      boja: knjiga.boja,
      opis: knjiga.opis
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function sacuvaj(dogadjaj) {
    dogadjaj.preventDefault();
    const knjiga = {
      naslov: obrazac.naslov.trim(),
      autorId: Number(obrazac.autorId),
      zanrId: Number(obrazac.zanrId),
      cena: Number(obrazac.cena),
      naStanju: Number(obrazac.naStanju),
      godina: Number(obrazac.godina),
      brojStrana: Number(obrazac.brojStrana),
      povez: obrazac.povez,
      boja: obrazac.boja,
      opis: obrazac.opis.trim()
    };
    const greskaUnosa = proveriKnjigu(knjiga);
    if (greskaUnosa) {
      setPoruka(greska(greskaUnosa));
      return;
    }
    if (knjigaZaIzmenu) {
      const id = knjigaZaIzmenu.id;
      const staroStanje = knjigaZaIzmenu.naStanju;
      izvrsi(async () => {
        const trenutna = await ucitaj("/knjige/" + id);
        const naStanju = knjiga.naStanju === staroStanje ? trenutna.naStanju : knjiga.naStanju;
        await izmeni("/knjige/" + id, { id, ...knjiga, naStanju });
      }, "Knjiga je izmenjena.");
    } else {
      izvrsi(() => kreiraj("/knjige", knjiga), "Knjiga je dodata.");
    }
    resetujFormu();
  }

  function obrisiKnjigu(id) {
    if (podaci.stavke.some((stavka) => stavka.knjigaId === id)) {
      setPoruka(greska("Knjiga se nalazi u porudžbinama i ne može da se obriše. Možete postaviti stanje na 0."));
      return;
    }
    if (!confirm("Obrisati knjigu i njene recenzije?")) {
      return;
    }
    izvrsi(async () => {
      const recenzije = podaci.recenzije.filter((recenzija) => recenzija.knjigaId === id);
      await Promise.all(recenzije.map((recenzija) => obrisi("/recenzije/" + recenzija.id)));
      await obrisi("/knjige/" + id);
    }, "Knjiga je obrisana.");
  }

  function nazivAutora(id) {
    return imeAutora(podaci.autori.find((autor) => autor.id === id));
  }

  function nazivZanra(id) {
    const zanr = podaci.zanrovi.find((element) => element.id === id);
    return zanr ? zanr.naziv : "-";
  }

  const redovi = podaci.knjige.map((knjiga) => (
    <tr key={knjiga.id}>
      <td>
        <span className="boja-uzorak" style={{ backgroundColor: knjiga.boja }}></span>
      </td>
      <td>
        <a href={"/knjiga/" + knjiga.id}>{knjiga.naslov}</a>
      </td>
      <td>{nazivAutora(knjiga.autorId)}</td>
      <td>{nazivZanra(knjiga.zanrId)}</td>
      <td>{formatCena(knjiga.cena)}</td>
      <td>{knjiga.naStanju}</td>
      <td className="akcije">
        <button type="button" className="dugme dugme-svetlo dugme-malo" onClick={() => zapocniIzmenu(knjiga)}>Izmeni</button>
        <button type="button" className="dugme dugme-opasno dugme-malo" onClick={() => obrisiKnjigu(knjiga.id)}>Obriši</button>
      </td>
    </tr>
  ));

  return (
    <section>
      <div className="kartica">
        <h2>{knjigaZaIzmenu ? "Izmena knjige" : "Nova knjiga"}</h2>
        <form onSubmit={sacuvaj} noValidate>
          <div className="polje">
            <label htmlFor="knjiga-naslov">Naslov</label>
            <input type="text" id="knjiga-naslov" name="naslov" value={obrazac.naslov} onChange={promeniPolje} />
          </div>
          <div className="polja-red">
            <div className="polje">
              <label htmlFor="knjiga-autor">Autor</label>
              <select id="knjiga-autor" name="autorId" value={obrazac.autorId} onChange={promeniPolje}>
                <option value="">Izaberite autora</option>
                {podaci.autori.map((autor) => (
                  <option key={autor.id} value={autor.id}>{imeAutora(autor)}</option>
                ))}
              </select>
            </div>
            <div className="polje">
              <label htmlFor="knjiga-zanr">Žanr</label>
              <select id="knjiga-zanr" name="zanrId" value={obrazac.zanrId} onChange={promeniPolje}>
                <option value="">Izaberite žanr</option>
                {podaci.zanrovi.map((zanr) => (
                  <option key={zanr.id} value={zanr.id}>{zanr.naziv}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="polja-red">
            <div className="polje">
              <label htmlFor="knjiga-cena">Cena (din)</label>
              <input type="number" id="knjiga-cena" name="cena" min="1" value={obrazac.cena} onChange={promeniPolje} />
            </div>
            <div className="polje">
              <label htmlFor="knjiga-stanje">Na stanju</label>
              <input type="number" id="knjiga-stanje" name="naStanju" min="0" value={obrazac.naStanju} onChange={promeniPolje} />
            </div>
          </div>
          <div className="polja-red">
            <div className="polje">
              <label htmlFor="knjiga-godina">Godina</label>
              <input type="number" id="knjiga-godina" name="godina" value={obrazac.godina} onChange={promeniPolje} />
            </div>
            <div className="polje">
              <label htmlFor="knjiga-strane">Broj strana</label>
              <input type="number" id="knjiga-strane" name="brojStrana" min="1" value={obrazac.brojStrana} onChange={promeniPolje} />
            </div>
          </div>
          <div className="polja-red">
            <div className="polje">
              <label htmlFor="knjiga-povez">Povez</label>
              <select id="knjiga-povez" name="povez" value={obrazac.povez} onChange={promeniPolje}>
                <option value="mek">Mek</option>
                <option value="tvrd">Tvrd</option>
              </select>
            </div>
            <div className="polje">
              <label htmlFor="knjiga-boja">Boja korice</label>
              <input type="color" id="knjiga-boja" name="boja" value={obrazac.boja} onChange={promeniPolje} />
            </div>
          </div>
          <div className="polje">
            <label htmlFor="knjiga-opis">Opis</label>
            <textarea id="knjiga-opis" name="opis" value={obrazac.opis} onChange={promeniPolje} />
          </div>
          <div className="obrazac-dno">
            <button type="submit" className="dugme">{knjigaZaIzmenu ? "Sačuvaj izmene" : "Dodaj knjigu"}</button>
            {knjigaZaIzmenu && (
              <button type="button" className="dugme dugme-svetlo" onClick={resetujFormu}>Otkaži</button>
            )}
          </div>
        </form>
      </div>
      <div className="kartica tabela-omotac">
        <Tabela zaglavlja={["", "Naslov", "Autor", "Žanr", "Cena", "Stanje", ""]} redovi={redovi} tekstPrazno="Nema knjiga." />
      </div>
    </section>
  );
}

export default AdminKnjige;
