import Tabela from "./Tabela.jsx";
import { formatCena, formatDatum } from "../pomocne.js";

function Pregled({ podaci }) {
  const aktivne = podaci.porudzbine.filter((porudzbina) => porudzbina.status !== "otkazana");
  const prodaja = aktivne.reduce((zbir, porudzbina) => zbir + porudzbina.ukupno, 0);
  const kupci = podaci.korisnici.filter((korisnik) => korisnik.uloga === "kupac");
  const nove = podaci.porudzbine.filter((porudzbina) => porudzbina.status === "nova");
  const polja = [
    { naziv: "Knjiga u ponudi", vrednost: podaci.knjige.length },
    { naziv: "Kupaca", vrednost: kupci.length },
    { naziv: "Novih porudžbina", vrednost: nove.length },
    { naziv: "Ukupna prodaja", vrednost: formatCena(prodaja) }
  ];

  function imeKupca(id) {
    const kupac = podaci.korisnici.find((korisnik) => korisnik.id === id);
    return kupac ? kupac.ime + " " + kupac.prezime : "Obrisan korisnik";
  }

  const poslednje = [...podaci.porudzbine]
    .sort((a, b) => new Date(b.datum) - new Date(a.datum))
    .slice(0, 5)
    .map((porudzbina) => (
      <tr key={porudzbina.id}>
        <td>#{porudzbina.id}</td>
        <td>{imeKupca(porudzbina.korisnikId)}</td>
        <td>{formatDatum(porudzbina.datum)}</td>
        <td>
          <span className={"status status-" + porudzbina.status}>{porudzbina.status}</span>
        </td>
      </tr>
    ));

  const malo = podaci.knjige
    .filter((knjiga) => knjiga.naStanju <= 3)
    .sort((a, b) => a.naStanju - b.naStanju)
    .map((knjiga) => (
      <tr key={knjiga.id}>
        <td>{knjiga.naslov}</td>
        <td>{knjiga.naStanju === 0 ? <span className="nema-na-stanju">nema</span> : knjiga.naStanju}</td>
      </tr>
    ));

  return (
    <section>
      <div className="statistika">
        {polja.map((polje) => (
          <div className="kartica statistika-polje" key={polje.naziv}>
            <strong>{polje.vrednost}</strong>
            <span>{polje.naziv}</span>
          </div>
        ))}
      </div>
      <div className="dve-kolone">
        <div className="kartica">
          <h2>Poslednje porudžbine</h2>
          <div className="tabela-omotac">
            <Tabela zaglavlja={["Broj", "Kupac", "Datum", "Status"]} redovi={poslednje} tekstPrazno="Još nema porudžbina." />
          </div>
        </div>
        <div className="kartica">
          <h2>Malo na stanju</h2>
          <div className="tabela-omotac">
            <Tabela zaglavlja={["Knjiga", "Na stanju"]} redovi={malo} tekstPrazno="Sve knjige imaju dovoljno primeraka." />
          </div>
        </div>
      </div>
    </section>
  );
}

export default Pregled;
