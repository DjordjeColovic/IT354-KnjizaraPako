const porukaKnjiga = document.getElementById("poruka");
const porukaRecenzija = document.getElementById("poruka-recenzija");
const detalji = document.getElementById("detalji");
const listaRecenzija = document.getElementById("lista-recenzija");
const sekcijaForma = document.getElementById("sekcija-forma");
const formaRecenzija = document.getElementById("forma-recenzija");
const poljeOcena = document.getElementById("ocena");
const poljeTekst = document.getElementById("tekst");
const dugmeRecenzija = document.getElementById("dugme-recenzija");
const otkaziIzmenu = document.getElementById("otkazi-izmenu");

const korisnik = trenutniKorisnik();
const knjigaId = Number(procitajParametar("id"));

let knjiga = null;
let recenzije = [];
let korisnici = [];
let recenzijaZaIzmenu = null;

prikaziZaglavlje("katalog");

function prikaziDetalje(autor, zanr) {
  document.title = "Pako | " + knjiga.naslov;
  const kupovina = !korisnik
    ? `<a href="prijava.html" class="dugme">Prijavite se za kupovinu</a>`
    : knjiga.naStanju > 0
      ? `<input type="number" id="kolicina" value="1" min="1" max="${knjiga.naStanju}">
         <button type="button" class="dugme" id="dodaj-u-korpu">Dodaj u korpu</button>`
      : `<span class="nema-na-stanju">Knjiga trenutno nije na stanju.</span>`;

  detalji.innerHTML = `
    <div>${koricaHTML(knjiga, autor)}</div>
    <div>
      <h1>${ocisti(knjiga.naslov)}</h1>
      <p class="autor">${ocisti(imeAutora(autor))}</p>
      <p class="ocena" id="prosek"></p>
      <p>${ocisti(knjiga.opis)}</p>
      <div class="podaci-knjige">
        <div class="podatak"><span>Žanr</span>${zanr ? ocisti(zanr.naziv) : "-"}</div>
        <div class="podatak"><span>Godina</span>${knjiga.godina}</div>
        <div class="podatak"><span>Broj strana</span>${knjiga.brojStrana}</div>
        <div class="podatak"><span>Povez</span>${knjiga.povez}</div>
        <div class="podatak"><span>Na stanju</span>${knjiga.naStanju} kom.</div>
      </div>
      <div class="cena">${formatCena(knjiga.cena)}</div>
      <div class="kupovina">${kupovina}</div>
      <div id="poruka-korpa" class="poruka sakriveno"></div>
      ${autor ? `<p class="napomena">O autoru: ${ocisti(autor.biografija)}</p>` : ""}
    </div>
  `;

  const dugmeKorpa = document.getElementById("dodaj-u-korpu");
  if (dugmeKorpa) {
    dugmeKorpa.addEventListener("click", dodajKnjiguUKorpu);
  }
}

function dodajKnjiguUKorpu() {
  const porukaKorpa = document.getElementById("poruka-korpa");
  const kolicina = Number(document.getElementById("kolicina").value);
  if (!Number.isInteger(kolicina) || kolicina < 1) {
    prikaziPoruku(porukaKorpa, "Količina mora biti ceo broj veći od nule.");
    return;
  }
  if (!dodajUKorpu(knjiga.id, kolicina, knjiga.naStanju)) {
    prikaziPoruku(porukaKorpa, "Na stanju nema dovoljno primeraka za ovu količinu.");
    return;
  }
  osveziBrojUKorpi();
  porukaKorpa.innerHTML = `Knjiga je dodata u korpu. <a href="korpa.html">Pogledajte korpu</a>`;
  porukaKorpa.className = "poruka poruka-uspeh";
}

function imeKorisnika(id) {
  const pronadjen = korisnici.find((osoba) => osoba.id === id);
  return pronadjen ? pronadjen.ime + " " + pronadjen.prezime.charAt(0) + "." : "Bivši korisnik";
}

function prikaziRecenzije() {
  const prosek = prosecnaOcena(recenzije);
  document.getElementById("prosek").textContent = recenzije.length > 0
    ? zvezdice(prosek) + " " + prosek.toFixed(1) + " (" + recenzije.length + " recenzija)"
    : "Knjiga još nema ocena.";
  document.getElementById("naslov-recenzija").textContent = "Recenzije (" + recenzije.length + ")";

  if (recenzije.length === 0) {
    listaRecenzija.innerHTML = `<p class="prazno">Budite prvi koji će oceniti ovu knjigu.</p>`;
  } else {
    listaRecenzija.innerHTML = [...recenzije]
      .sort((a, b) => new Date(b.datum) - new Date(a.datum))
      .map((recenzija) => {
        const svoja = korisnik && recenzija.korisnikId === korisnik.id;
        const admin = korisnik && korisnik.uloga === "admin";
        const akcije = svoja || admin
          ? `<div class="recenzija-akcije">
               ${svoja ? `<button type="button" class="dugme dugme-svetlo dugme-malo" onclick="zapocniIzmenu(${recenzija.id})">Izmeni</button>` : ""}
               <button type="button" class="dugme dugme-opasno dugme-malo" onclick="obrisiRecenziju(${recenzija.id})">Obriši</button>
             </div>`
          : "";
        return `
          <div class="recenzija">
            <div class="recenzija-zaglavlje">
              <strong>${ocisti(imeKorisnika(recenzija.korisnikId))} <span class="ocena">${zvezdice(recenzija.ocena)}</span></strong>
              <span class="recenzija-datum">${formatDatum(recenzija.datum)}</span>
            </div>
            <p>${ocisti(recenzija.tekst)}</p>
            ${akcije}
          </div>
        `;
      })
      .join("");
  }

  const vecOcenio = korisnik && recenzije.some((recenzija) => recenzija.korisnikId === korisnik.id);
  if (!korisnik) {
    document.getElementById("poziv-prijava").classList.remove("sakriveno");
    sekcijaForma.classList.add("sakriveno");
  } else if (vecOcenio && !recenzijaZaIzmenu) {
    sekcijaForma.classList.add("sakriveno");
  } else {
    sekcijaForma.classList.remove("sakriveno");
  }
}

function resetujFormu() {
  recenzijaZaIzmenu = null;
  formaRecenzija.reset();
  document.getElementById("naslov-forme").textContent = "Napišite recenziju";
  dugmeRecenzija.textContent = "Objavi recenziju";
  otkaziIzmenu.classList.add("sakriveno");
  sakrijPoruku(porukaRecenzija);
}

function zapocniIzmenu(id) {
  recenzijaZaIzmenu = recenzije.find((recenzija) => recenzija.id === id);
  poljeOcena.value = recenzijaZaIzmenu.ocena;
  poljeTekst.value = recenzijaZaIzmenu.tekst;
  document.getElementById("naslov-forme").textContent = "Izmena recenzije";
  dugmeRecenzija.textContent = "Sačuvaj izmenu";
  otkaziIzmenu.classList.remove("sakriveno");
  sekcijaForma.classList.remove("sakriveno");
  sekcijaForma.scrollIntoView({ behavior: "smooth" });
}

async function obrisiRecenziju(id) {
  if (!confirm("Da li ste sigurni da želite da obrišete recenziju?")) {
    return;
  }
  try {
    await obrisi("/recenzije/" + id);
    recenzije = recenzije.filter((recenzija) => recenzija.id !== id);
    resetujFormu();
    prikaziRecenzije();
  } catch (greska) {
    prikaziPoruku(porukaKnjiga, greska.message);
  }
}

formaRecenzija.addEventListener("submit", async (dogadjaj) => {
  dogadjaj.preventDefault();
  const ocena = Number(poljeOcena.value);
  const tekst = poljeTekst.value.trim();
  if (!ocena) {
    prikaziPoruku(porukaRecenzija, "Izaberite ocenu.");
    return;
  }
  if (tekst.length < 5) {
    prikaziPoruku(porukaRecenzija, "Utisak mora da ima najmanje 5 karaktera.");
    return;
  }

  dugmeRecenzija.disabled = true;
  try {
    if (recenzijaZaIzmenu) {
      const izmenjena = await izmeni("/recenzije/" + recenzijaZaIzmenu.id, { ...recenzijaZaIzmenu, ocena, tekst });
      recenzije = recenzije.map((recenzija) => (recenzija.id === izmenjena.id ? izmenjena : recenzija));
    } else {
      const nova = await kreiraj("/recenzije", {
        knjigaId: knjiga.id,
        korisnikId: korisnik.id,
        ocena,
        tekst,
        datum: new Date().toISOString()
      });
      recenzije.push(nova);
      korisnici.push(korisnik);
    }
    resetujFormu();
    prikaziRecenzije();
  } catch (greska) {
    prikaziPoruku(porukaRecenzija, greska.message);
  } finally {
    dugmeRecenzija.disabled = false;
  }
});

otkaziIzmenu.addEventListener("click", () => {
  resetujFormu();
  prikaziRecenzije();
});

async function ucitajKnjigu() {
  if (!knjigaId) {
    window.location.replace("katalog.html?poruka=nepostoji");
    return;
  }
  try {
    const knjige = await ucitaj("/knjige?id=" + knjigaId);
    if (knjige.length === 0) {
      window.location.replace("katalog.html?poruka=nepostoji");
      return;
    }
    knjiga = knjige[0];
    const [autor, zanr, recenzijeKnjige] = await Promise.all([
      ucitaj("/autori/" + knjiga.autorId),
      ucitaj("/zanrovi/" + knjiga.zanrId),
      ucitaj("/recenzije?knjigaId=" + knjiga.id)
    ]);
    recenzije = recenzijeKnjige;
    if (recenzije.length > 0) {
      korisnici = await ucitaj("/korisnici?" + upitPoId("id", recenzije.map((recenzija) => recenzija.korisnikId)));
    }
    prikaziDetalje(autor, zanr);
    prikaziRecenzije();
  } catch (greska) {
    prikaziPoruku(porukaKnjiga, greska.message);
  }
}

ucitajKnjigu();
