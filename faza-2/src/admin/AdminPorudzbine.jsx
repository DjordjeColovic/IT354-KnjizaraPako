import { useState } from "react";
import Tabela from "./Tabela.jsx";
import { formatCena, formatDatum, upitPoId } from "../pomocne.js";
import { ucitaj, promeni } from "../api.js";

function AdminPorudzbine({ podaci, izvrsi }) {
  const [filterStatus, setFilterStatus] = useState("");

  function imeKupca(id) {
    const kupac = podaci.korisnici.find((korisnik) => korisnik.id === id);
    return kupac ? kupac.ime + " " + kupac.prezime : "Obrisan korisnik";
  }

  function promeniStatus(id, status) {
    if (status === "otkazana" && !confirm("Otkazati porudžbinu #" + id + "? Knjige se vraćaju na stanje.")) {
      return;
    }
    const prikazana = podaci.porudzbine.find((element) => element.id === id);
    izvrsi(async () => {
      const porudzbina = await ucitaj("/porudzbine/" + id);
      if (porudzbina.status !== prikazana.status) {
        throw new Error("Porudžbina je u međuvremenu promenjena. Osvežite stranicu.");
      }
      await promeni("/porudzbine/" + id, { status });
      if (status === "otkazana") {
        const stavke = podaci.stavke.filter((stavka) => stavka.porudzbinaId === id);
        const knjige = await ucitaj("/knjige?" + upitPoId("id", stavke.map((stavka) => stavka.knjigaId)));
        await Promise.all(
          stavke.map((stavka) => {
            const knjiga = knjige.find((element) => element.id === stavka.knjigaId);
            return knjiga ? promeni("/knjige/" + knjiga.id, { naStanju: knjiga.naStanju + stavka.kolicina }) : null;
          })
        );
      }
    }, "Status porudžbine #" + id + " je promenjen u „" + status + "“.");
  }

  const izabrane = podaci.porudzbine
    .filter((porudzbina) => filterStatus === "" || porudzbina.status === filterStatus)
    .sort((a, b) => new Date(b.datum) - new Date(a.datum));

  const redovi = izabrane.map((porudzbina) => {
    const stavke = podaci.stavke.filter((stavka) => stavka.porudzbinaId === porudzbina.id);
    return (
      <tr key={porudzbina.id}>
        <td>#{porudzbina.id}</td>
        <td>
          {imeKupca(porudzbina.korisnikId)}
          <br />
          <span className="napomena">
            {porudzbina.grad}, {porudzbina.telefon}
          </span>
        </td>
        <td>{formatDatum(porudzbina.datum)}</td>
        <td>
          {stavke.map((stavka) => {
            const knjiga = podaci.knjige.find((element) => element.id === stavka.knjigaId);
            return (
              <div key={stavka.id}>
                {knjiga ? knjiga.naslov : "Obrisana knjiga"} × {stavka.kolicina}
              </div>
            );
          })}
        </td>
        <td>{formatCena(porudzbina.ukupno)}</td>
        <td>
          <span className={"status status-" + porudzbina.status}>{porudzbina.status}</span>
        </td>
        <td className="akcije">
          {porudzbina.status === "nova" && (
            <button type="button" className="dugme dugme-sporedno dugme-malo" onClick={() => promeniStatus(porudzbina.id, "poslata")}>Pošalji</button>
          )}
          {porudzbina.status === "poslata" && (
            <button type="button" className="dugme dugme-sporedno dugme-malo" onClick={() => promeniStatus(porudzbina.id, "isporučena")}>Isporučena</button>
          )}
          {(porudzbina.status === "nova" || porudzbina.status === "poslata") && (
            <button type="button" className="dugme dugme-opasno dugme-malo" onClick={() => promeniStatus(porudzbina.id, "otkazana")}>Otkaži</button>
          )}
        </td>
      </tr>
    );
  });

  return (
    <section className="kartica">
      <div className="naslov-strane">
        <h2>Porudžbine</h2>
        <select className="izbor-statusa" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">Svi statusi</option>
          <option value="nova">Nove</option>
          <option value="poslata">Poslate</option>
          <option value="isporučena">Isporučene</option>
          <option value="otkazana">Otkazane</option>
        </select>
      </div>
      <div className="tabela-omotac">
        <Tabela
          zaglavlja={["Broj", "Kupac", "Datum", "Knjige", "Ukupno", "Status", ""]}
          redovi={redovi}
          tekstPrazno="Nema porudžbina sa izabranim statusom."
        />
      </div>
    </section>
  );
}

export default AdminPorudzbine;
