import Tabela from "./Tabela.jsx";
import { formatDatum, greska } from "../pomocne.js";
import { promeni, obrisi } from "../api.js";

function AdminKorisnici({ podaci, izvrsi, setPoruka, administrator }) {
  function promeniUlogu(korisnik) {
    const novaUloga = korisnik.uloga === "admin" ? "kupac" : "admin";
    izvrsi(() => promeni("/korisnici/" + korisnik.id, { uloga: novaUloga }), "Korisnik " + korisnik.ime + " je sada " + novaUloga + ".");
  }

  function obrisiKorisnika(id) {
    if (podaci.porudzbine.some((porudzbina) => porudzbina.korisnikId === id)) {
      setPoruka(greska("Korisnik ima porudžbine i ne može da se obriše."));
      return;
    }
    if (!confirm("Obrisati korisnika i njegove recenzije?")) {
      return;
    }
    izvrsi(async () => {
      const recenzije = podaci.recenzije.filter((recenzija) => recenzija.korisnikId === id);
      await Promise.all(recenzije.map((recenzija) => obrisi("/recenzije/" + recenzija.id)));
      await obrisi("/korisnici/" + id);
    }, "Korisnik je obrisan.");
  }

  const redovi = podaci.korisnici.map((korisnik) => (
    <tr key={korisnik.id}>
      <td>{korisnik.ime} {korisnik.prezime}</td>
      <td>{korisnik.email}</td>
      <td>{korisnik.grad}</td>
      <td>{korisnik.uloga}</td>
      <td>{podaci.porudzbine.filter((porudzbina) => porudzbina.korisnikId === korisnik.id).length}</td>
      <td>{formatDatum(korisnik.datumRegistracije)}</td>
      <td className="akcije">
        {korisnik.id === administrator.id ? (
          <span className="napomena">Vaš nalog</span>
        ) : (
          <>
            <button type="button" className="dugme dugme-svetlo dugme-malo" onClick={() => promeniUlogu(korisnik)}>
              {korisnik.uloga === "admin" ? "Postavi za kupca" : "Postavi za admina"}
            </button>
            <button type="button" className="dugme dugme-opasno dugme-malo" onClick={() => obrisiKorisnika(korisnik.id)}>Obriši</button>
          </>
        )}
      </td>
    </tr>
  ));

  return (
    <section className="kartica tabela-omotac">
      <Tabela
        zaglavlja={["Ime i prezime", "Email", "Grad", "Uloga", "Porudžbina", "Registrovan", ""]}
        redovi={redovi}
        tekstPrazno="Nema korisnika."
      />
    </section>
  );
}

export default AdminKorisnici;
