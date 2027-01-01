const porukaAdmin = document.getElementById("poruka");
const administrator = zahtevajAdmina();

const podaci = {
  knjige: [],
  autori: [],
  zanrovi: [],
  porudzbine: [],
  stavke: [],
  korisnici: [],
  recenzije: []
};

let knjigaZaIzmenu = null;
let autorZaIzmenu = null;
let zanrZaIzmenu = null;

function tabela(zaglavlja, redovi, tekstPrazno) {
  if (redovi.length === 0) {
    return `<p class="prazno">${tekstPrazno}</p>`;
  }
  return `
    <table>
      <thead><tr>${zaglavlja.map((naslov) => `<th>${naslov}</th>`).join("")}</tr></thead>
      <tbody>${redovi.join("")}</tbody>
    </table>
  `;
}

function nazivAutora(id) {
  return imeAutora(podaci.autori.find((autor) => autor.id === id));
}

function nazivZanra(id) {
  const zanr = podaci.zanrovi.find((element) => element.id === id);
  return zanr ? zanr.naziv : "-";
}

function imeKupca(id) {
  const kupac = podaci.korisnici.find((korisnik) => korisnik.id === id);
  return kupac ? kupac.ime + " " + kupac.prezime : "Obrisan korisnik";
}

async function izvrsi(akcija, tekstUspeha) {
  try {
    await akcija();
    await ucitajSve();
    prikaziPoruku(porukaAdmin, tekstUspeha, "uspeh");
  } catch (greska) {
    prikaziPoruku(porukaAdmin, greska.message);
  }
}

function prikaziPregled() {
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
  document.getElementById("statistika").innerHTML = polja
    .map((polje) => `<div class="kartica statistika-polje"><strong>${polje.vrednost}</strong><span>${polje.naziv}</span></div>`)
    .join("");

  const poslednje = [...podaci.porudzbine]
    .sort((a, b) => new Date(b.datum) - new Date(a.datum))
    .slice(0, 5)
    .map((porudzbina) => `
      <tr>
        <td>#${porudzbina.id}</td>
        <td>${ocisti(imeKupca(porudzbina.korisnikId))}</td>
        <td>${formatDatum(porudzbina.datum)}</td>
        <td><span class="status status-${porudzbina.status}">${porudzbina.status}</span></td>
      </tr>
    `);
  document.getElementById("poslednje-porudzbine").innerHTML = tabela(["Broj", "Kupac", "Datum", "Status"], poslednje, "Još nema porudžbina.");

  const malo = podaci.knjige
    .filter((knjiga) => knjiga.naStanju <= 3)
    .sort((a, b) => a.naStanju - b.naStanju)
    .map((knjiga) => `
      <tr>
        <td>${ocisti(knjiga.naslov)}</td>
        <td>${knjiga.naStanju === 0 ? `<span class="nema-na-stanju">nema</span>` : knjiga.naStanju}</td>
      </tr>
    `);
  document.getElementById("malo-na-stanju").innerHTML = tabela(["Knjiga", "Na stanju"], malo, "Sve knjige imaju dovoljno primeraka.");
}

const formaKnjiga = document.getElementById("forma-knjiga");

function popuniIzbor(id, opcije) {
  const izbor = document.getElementById(id);
  const izabrano = izbor.value;
  izbor.innerHTML = opcije.join("");
  if (izabrano) {
    izbor.value = izabrano;
  }
}

function popuniIzbore() {
  popuniIzbor("knjiga-autor", podaci.autori.map((autor) => `<option value="${autor.id}">${ocisti(imeAutora(autor))}</option>`));
  popuniIzbor("knjiga-zanr", podaci.zanrovi.map((zanr) => `<option value="${zanr.id}">${ocisti(zanr.naziv)}</option>`));
}

function prikaziKnjigeAdmin() {
  const redovi = podaci.knjige.map((knjiga) => `
    <tr>
      <td><span class="boja-uzorak" style="background-color: ${knjiga.boja}"></span></td>
      <td><a href="knjiga.html?id=${knjiga.id}">${ocisti(knjiga.naslov)}</a></td>
      <td>${ocisti(nazivAutora(knjiga.autorId))}</td>
      <td>${ocisti(nazivZanra(knjiga.zanrId))}</td>
      <td>${formatCena(knjiga.cena)}</td>
      <td>${knjiga.naStanju}</td>
      <td class="akcije">
        <button type="button" class="dugme dugme-svetlo dugme-malo" onclick="zapocniIzmenuKnjige(${knjiga.id})">Izmeni</button>
        <button type="button" class="dugme dugme-opasno dugme-malo" onclick="obrisiKnjigu(${knjiga.id})">Obriši</button>
      </td>
    </tr>
  `);
  document.getElementById("tabela-knjige").innerHTML = tabela(["", "Naslov", "Autor", "Žanr", "Cena", "Stanje", ""], redovi, "Nema knjiga.");
}

function procitajKnjigu() {
  return {
    naslov: document.getElementById("knjiga-naslov").value.trim(),
    autorId: Number(document.getElementById("knjiga-autor").value),
    zanrId: Number(document.getElementById("knjiga-zanr").value),
    cena: Number(document.getElementById("knjiga-cena").value),
    naStanju: Number(document.getElementById("knjiga-stanje").value),
    godina: Number(document.getElementById("knjiga-godina").value),
    brojStrana: Number(document.getElementById("knjiga-strane").value),
    povez: document.getElementById("knjiga-povez").value,
    boja: document.getElementById("knjiga-boja").value,
    opis: document.getElementById("knjiga-opis").value.trim()
  };
}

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

function resetujFormuKnjige() {
  knjigaZaIzmenu = null;
  formaKnjiga.reset();
  document.getElementById("naslov-forme-knjiga").textContent = "Nova knjiga";
  document.getElementById("dugme-knjiga").textContent = "Dodaj knjigu";
  document.getElementById("otkazi-knjiga").classList.add("sakriveno");
}

function zapocniIzmenuKnjige(id) {
  knjigaZaIzmenu = podaci.knjige.find((knjiga) => knjiga.id === id);
  document.getElementById("knjiga-naslov").value = knjigaZaIzmenu.naslov;
  document.getElementById("knjiga-autor").value = knjigaZaIzmenu.autorId;
  document.getElementById("knjiga-zanr").value = knjigaZaIzmenu.zanrId;
  document.getElementById("knjiga-cena").value = knjigaZaIzmenu.cena;
  document.getElementById("knjiga-stanje").value = knjigaZaIzmenu.naStanju;
  document.getElementById("knjiga-godina").value = knjigaZaIzmenu.godina;
  document.getElementById("knjiga-strane").value = knjigaZaIzmenu.brojStrana;
  document.getElementById("knjiga-povez").value = knjigaZaIzmenu.povez;
  document.getElementById("knjiga-boja").value = knjigaZaIzmenu.boja;
  document.getElementById("knjiga-opis").value = knjigaZaIzmenu.opis;
  document.getElementById("naslov-forme-knjiga").textContent = "Izmena knjige";
  document.getElementById("dugme-knjiga").textContent = "Sačuvaj izmene";
  document.getElementById("otkazi-knjiga").classList.remove("sakriveno");
  formaKnjiga.scrollIntoView({ behavior: "smooth" });
}

formaKnjiga.addEventListener("submit", (dogadjaj) => {
  dogadjaj.preventDefault();
  const knjiga = procitajKnjigu();
  const greskaUnosa = proveriKnjigu(knjiga);
  if (greskaUnosa) {
    prikaziPoruku(porukaAdmin, greskaUnosa);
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
  resetujFormuKnjige();
});

document.getElementById("otkazi-knjiga").addEventListener("click", resetujFormuKnjige);

function obrisiKnjigu(id) {
  const uPorudzbinama = podaci.stavke.some((stavka) => stavka.knjigaId === id);
  if (uPorudzbinama) {
    prikaziPoruku(porukaAdmin, "Knjiga se nalazi u porudžbinama i ne može da se obriše. Možete postaviti stanje na 0.");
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

const formaAutor = document.getElementById("forma-autor");

function prikaziAutore() {
  const redovi = podaci.autori.map((autor) => {
    const broj = podaci.knjige.filter((knjiga) => knjiga.autorId === autor.id).length;
    return `
      <tr>
        <td>${ocisti(imeAutora(autor))}</td>
        <td>${ocisti(autor.zemlja)}</td>
        <td>${broj}</td>
        <td class="akcije">
          <button type="button" class="dugme dugme-svetlo dugme-malo" onclick="zapocniIzmenuAutora(${autor.id})">Izmeni</button>
          <button type="button" class="dugme dugme-opasno dugme-malo" onclick="obrisiAutora(${autor.id})">Obriši</button>
        </td>
      </tr>
    `;
  });
  document.getElementById("tabela-autori").innerHTML = tabela(["Autor", "Zemlja", "Knjiga", ""], redovi, "Nema autora.");
}

function resetujFormuAutora() {
  autorZaIzmenu = null;
  formaAutor.reset();
  document.getElementById("naslov-forme-autor").textContent = "Novi autor";
  document.getElementById("dugme-autor").textContent = "Dodaj autora";
  document.getElementById("otkazi-autor").classList.add("sakriveno");
}

function zapocniIzmenuAutora(id) {
  autorZaIzmenu = podaci.autori.find((autor) => autor.id === id);
  document.getElementById("autor-ime").value = autorZaIzmenu.ime;
  document.getElementById("autor-prezime").value = autorZaIzmenu.prezime;
  document.getElementById("autor-zemlja").value = autorZaIzmenu.zemlja;
  document.getElementById("autor-biografija").value = autorZaIzmenu.biografija;
  document.getElementById("naslov-forme-autor").textContent = "Izmena autora";
  document.getElementById("dugme-autor").textContent = "Sačuvaj izmene";
  document.getElementById("otkazi-autor").classList.remove("sakriveno");
}

formaAutor.addEventListener("submit", (dogadjaj) => {
  dogadjaj.preventDefault();
  const autor = {
    ime: document.getElementById("autor-ime").value.trim(),
    prezime: document.getElementById("autor-prezime").value.trim(),
    zemlja: document.getElementById("autor-zemlja").value.trim(),
    biografija: document.getElementById("autor-biografija").value.trim()
  };
  if (!autor.ime || !autor.prezime || !autor.zemlja) {
    prikaziPoruku(porukaAdmin, "Unesite ime, prezime i zemlju autora.");
    return;
  }
  if (autorZaIzmenu) {
    const id = autorZaIzmenu.id;
    izvrsi(() => izmeni("/autori/" + id, { id, ...autor }), "Autor je izmenjen.");
  } else {
    izvrsi(() => kreiraj("/autori", autor), "Autor je dodat.");
  }
  resetujFormuAutora();
});

document.getElementById("otkazi-autor").addEventListener("click", resetujFormuAutora);

function obrisiAutora(id) {
  if (podaci.knjige.some((knjiga) => knjiga.autorId === id)) {
    prikaziPoruku(porukaAdmin, "Autor ima knjige u ponudi i ne može da se obriše.");
    return;
  }
  if (!confirm("Obrisati autora?")) {
    return;
  }
  izvrsi(() => obrisi("/autori/" + id), "Autor je obrisan.");
}

const formaZanr = document.getElementById("forma-zanr");

function prikaziZanrove() {
  const redovi = podaci.zanrovi.map((zanr) => {
    const broj = podaci.knjige.filter((knjiga) => knjiga.zanrId === zanr.id).length;
    return `
      <tr>
        <td>${ocisti(zanr.naziv)}</td>
        <td>${ocisti(zanr.opis)}</td>
        <td>${broj}</td>
        <td class="akcije">
          <button type="button" class="dugme dugme-svetlo dugme-malo" onclick="zapocniIzmenuZanra(${zanr.id})">Izmeni</button>
          <button type="button" class="dugme dugme-opasno dugme-malo" onclick="obrisiZanr(${zanr.id})">Obriši</button>
        </td>
      </tr>
    `;
  });
  document.getElementById("tabela-zanrovi").innerHTML = tabela(["Naziv", "Opis", "Knjiga", ""], redovi, "Nema žanrova.");
}

function resetujFormuZanra() {
  zanrZaIzmenu = null;
  formaZanr.reset();
  document.getElementById("naslov-forme-zanr").textContent = "Novi žanr";
  document.getElementById("dugme-zanr").textContent = "Dodaj žanr";
  document.getElementById("otkazi-zanr").classList.add("sakriveno");
}

function zapocniIzmenuZanra(id) {
  zanrZaIzmenu = podaci.zanrovi.find((zanr) => zanr.id === id);
  document.getElementById("zanr-naziv").value = zanrZaIzmenu.naziv;
  document.getElementById("zanr-opis").value = zanrZaIzmenu.opis;
  document.getElementById("naslov-forme-zanr").textContent = "Izmena žanra";
  document.getElementById("dugme-zanr").textContent = "Sačuvaj izmene";
  document.getElementById("otkazi-zanr").classList.remove("sakriveno");
}

formaZanr.addEventListener("submit", (dogadjaj) => {
  dogadjaj.preventDefault();
  const zanr = {
    naziv: document.getElementById("zanr-naziv").value.trim(),
    opis: document.getElementById("zanr-opis").value.trim()
  };
  if (!zanr.naziv) {
    prikaziPoruku(porukaAdmin, "Unesite naziv žanra.");
    return;
  }
  const isti = podaci.zanrovi.find((element) => element.naziv.toLowerCase() === zanr.naziv.toLowerCase());
  if (isti && (!zanrZaIzmenu || isti.id !== zanrZaIzmenu.id)) {
    prikaziPoruku(porukaAdmin, "Žanr sa tim nazivom već postoji.");
    return;
  }
  if (zanrZaIzmenu) {
    const id = zanrZaIzmenu.id;
    izvrsi(() => izmeni("/zanrovi/" + id, { id, ...zanr }), "Žanr je izmenjen.");
  } else {
    izvrsi(() => kreiraj("/zanrovi", zanr), "Žanr je dodat.");
  }
  resetujFormuZanra();
});

document.getElementById("otkazi-zanr").addEventListener("click", resetujFormuZanra);

function obrisiZanr(id) {
  if (podaci.knjige.some((knjiga) => knjiga.zanrId === id)) {
    prikaziPoruku(porukaAdmin, "Žanr sadrži knjige i ne može da se obriše.");
    return;
  }
  if (!confirm("Obrisati žanr?")) {
    return;
  }
  izvrsi(() => obrisi("/zanrovi/" + id), "Žanr je obrisan.");
}

const filterStatus = document.getElementById("filter-status");

function prikaziPorudzbineAdmin() {
  const izabrane = podaci.porudzbine
    .filter((porudzbina) => filterStatus.value === "" || porudzbina.status === filterStatus.value)
    .sort((a, b) => new Date(b.datum) - new Date(a.datum));

  const redovi = izabrane.map((porudzbina) => {
    const stavke = podaci.stavke.filter((stavka) => stavka.porudzbinaId === porudzbina.id);
    const spisak = stavke
      .map((stavka) => {
        const knjiga = podaci.knjige.find((element) => element.id === stavka.knjigaId);
        return (knjiga ? ocisti(knjiga.naslov) : "Obrisana knjiga") + " × " + stavka.kolicina;
      })
      .join("<br>");
    let akcije = "";
    if (porudzbina.status === "nova") {
      akcije = `<button type="button" class="dugme dugme-sporedno dugme-malo" onclick="promeniStatus(${porudzbina.id}, 'poslata')">Pošalji</button>`;
    }
    if (porudzbina.status === "poslata") {
      akcije = `<button type="button" class="dugme dugme-sporedno dugme-malo" onclick="promeniStatus(${porudzbina.id}, 'isporučena')">Isporučena</button>`;
    }
    if (porudzbina.status === "nova" || porudzbina.status === "poslata") {
      akcije += `<button type="button" class="dugme dugme-opasno dugme-malo" onclick="promeniStatus(${porudzbina.id}, 'otkazana')">Otkaži</button>`;
    }
    return `
      <tr>
        <td>#${porudzbina.id}</td>
        <td>${ocisti(imeKupca(porudzbina.korisnikId))}<br><span class="napomena">${ocisti(porudzbina.grad)}, ${ocisti(porudzbina.telefon)}</span></td>
        <td>${formatDatum(porudzbina.datum)}</td>
        <td>${spisak}</td>
        <td>${formatCena(porudzbina.ukupno)}</td>
        <td><span class="status status-${porudzbina.status}">${porudzbina.status}</span></td>
        <td class="akcije">${akcije}</td>
      </tr>
    `;
  });
  document.getElementById("tabela-porudzbine").innerHTML = tabela(["Broj", "Kupac", "Datum", "Knjige", "Ukupno", "Status", ""], redovi, "Nema porudžbina sa izabranim statusom.");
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

filterStatus.addEventListener("change", prikaziPorudzbineAdmin);

function prikaziKorisnike() {
  const redovi = podaci.korisnici.map((korisnik) => {
    const brojPorudzbina = podaci.porudzbine.filter((porudzbina) => porudzbina.korisnikId === korisnik.id).length;
    const jaSam = korisnik.id === administrator.id;
    const akcije = jaSam
      ? `<span class="napomena">Vaš nalog</span>`
      : `<button type="button" class="dugme dugme-svetlo dugme-malo" onclick="promeniUlogu(${korisnik.id})">${korisnik.uloga === "admin" ? "Postavi za kupca" : "Postavi za admina"}</button>
         <button type="button" class="dugme dugme-opasno dugme-malo" onclick="obrisiKorisnika(${korisnik.id})">Obriši</button>`;
    return `
      <tr>
        <td>${ocisti(korisnik.ime + " " + korisnik.prezime)}</td>
        <td>${ocisti(korisnik.email)}</td>
        <td>${ocisti(korisnik.grad)}</td>
        <td>${korisnik.uloga}</td>
        <td>${brojPorudzbina}</td>
        <td>${formatDatum(korisnik.datumRegistracije)}</td>
        <td class="akcije">${akcije}</td>
      </tr>
    `;
  });
  document.getElementById("tabela-korisnici").innerHTML = tabela(["Ime i prezime", "Email", "Grad", "Uloga", "Porudžbina", "Registrovan", ""], redovi, "Nema korisnika.");
}

function promeniUlogu(id) {
  const korisnik = podaci.korisnici.find((element) => element.id === id);
  const novaUloga = korisnik.uloga === "admin" ? "kupac" : "admin";
  izvrsi(() => promeni("/korisnici/" + id, { uloga: novaUloga }), "Korisnik " + korisnik.ime + " je sada " + novaUloga + ".");
}

function obrisiKorisnika(id) {
  if (podaci.porudzbine.some((porudzbina) => porudzbina.korisnikId === id)) {
    prikaziPoruku(porukaAdmin, "Korisnik ima porudžbine i ne može da se obriše.");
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

function prikaziSve() {
  prikaziPregled();
  popuniIzbore();
  prikaziKnjigeAdmin();
  prikaziAutore();
  prikaziZanrove();
  prikaziPorudzbineAdmin();
  prikaziKorisnike();
}

async function ucitajSve() {
  const [knjige, autori, zanrovi, porudzbine, stavke, korisnici, recenzije] = await Promise.all([
    ucitaj("/knjige"),
    ucitaj("/autori"),
    ucitaj("/zanrovi"),
    ucitaj("/porudzbine"),
    ucitaj("/stavke"),
    ucitaj("/korisnici"),
    ucitaj("/recenzije")
  ]);
  podaci.knjige = knjige;
  podaci.autori = autori;
  podaci.zanrovi = zanrovi;
  podaci.porudzbine = porudzbine;
  podaci.stavke = stavke;
  podaci.korisnici = korisnici;
  podaci.recenzije = recenzije;
  prikaziSve();
}

function prikaziTab(naziv) {
  document.querySelectorAll(".tab").forEach((dugme) => {
    dugme.classList.toggle("aktivan", dugme.dataset.tab === naziv);
  });
  document.querySelectorAll(".tab-sadrzaj").forEach((sekcija) => {
    sekcija.classList.toggle("sakriveno", sekcija.id !== "tab-" + naziv);
  });
  sakrijPoruku(porukaAdmin);
}

document.querySelectorAll(".tab").forEach((dugme) => {
  dugme.addEventListener("click", () => prikaziTab(dugme.dataset.tab));
});

if (administrator) {
  prikaziZaglavlje("admin");
  ucitajSve().catch((greska) => prikaziPoruku(porukaAdmin, greska.message));
}
