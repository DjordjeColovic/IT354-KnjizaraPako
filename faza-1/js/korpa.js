const porukaKorpa = document.getElementById("poruka");
const stavkeKorpe = document.getElementById("stavke-korpe");
const dugmePoruci = document.getElementById("dugme-poruci");

let knjigeUKorpi = [];
let autoriKorpa = [];

if (zahtevajPrijavu()) {
  prikaziZaglavlje("korpa");
  ucitajKorpuStranice();
}

function nadjiKnjigu(id) {
  return knjigeUKorpi.find((knjiga) => knjiga.id === id);
}

function prikaziKorpu() {
  const korpa = ucitajKorpu().filter((stavka) => nadjiKnjigu(stavka.knjigaId));
  osveziBrojUKorpi();

  if (korpa.length === 0) {
    stavkeKorpe.innerHTML = `<p class="prazno">Korpa je prazna. <a href="katalog.html">Pogledajte katalog</a></p>`;
    dugmePoruci.classList.add("sakriveno");
  } else {
    dugmePoruci.classList.remove("sakriveno");
    stavkeKorpe.innerHTML = korpa
      .map((stavka) => {
        const knjiga = nadjiKnjigu(stavka.knjigaId);
        const autor = autoriKorpa.find((osoba) => osoba.id === knjiga.autorId);
        return `
          <div class="stavka-korpe">
            ${koricaHTML(knjiga, autor)}
            <div>
              <strong><a href="knjiga.html?id=${knjiga.id}">${ocisti(knjiga.naslov)}</a></strong>
              <p class="autor">${ocisti(imeAutora(autor))} · ${formatCena(knjiga.cena)}</p>
            </div>
            <input type="number" min="1" max="${knjiga.naStanju}" value="${stavka.kolicina}" onchange="promeniKolicinu(${knjiga.id}, this)" aria-label="Količina">
            <strong>${formatCena(knjiga.cena * stavka.kolicina)}</strong>
            <button type="button" class="dugme dugme-svetlo dugme-malo" onclick="ukloniIzKorpe(${knjiga.id})">Ukloni</button>
          </div>
        `;
      })
      .join("");
  }

  const medjuzbir = korpa.reduce((zbir, stavka) => zbir + nadjiKnjigu(stavka.knjigaId).cena * stavka.kolicina, 0);
  const dostava = izracunajDostavu(medjuzbir);
  document.getElementById("medjuzbir").textContent = formatCena(medjuzbir);
  document.getElementById("dostava").textContent = dostava === 0 ? "besplatna" : formatCena(dostava);
  document.getElementById("ukupno").textContent = formatCena(medjuzbir + dostava);
}

function promeniKolicinu(knjigaId, polje) {
  const knjiga = nadjiKnjigu(knjigaId);
  let kolicina = Number(polje.value);
  if (!Number.isInteger(kolicina) || kolicina < 1) {
    kolicina = 1;
  }
  if (kolicina > knjiga.naStanju) {
    kolicina = knjiga.naStanju;
    prikaziPoruku(porukaKorpa, "Najveća dostupna količina knjige „" + knjiga.naslov + "“ je " + knjiga.naStanju + ".", "info");
  } else {
    sakrijPoruku(porukaKorpa);
  }
  const korpa = ucitajKorpu().map((stavka) => (stavka.knjigaId === knjigaId ? { ...stavka, kolicina } : stavka));
  sacuvajKorpu(korpa);
  prikaziKorpu();
}

function ukloniIzKorpe(knjigaId) {
  sacuvajKorpu(ucitajKorpu().filter((stavka) => stavka.knjigaId !== knjigaId));
  sakrijPoruku(porukaKorpa);
  prikaziKorpu();
}

async function ucitajKorpuStranice() {
  try {
    const korpa = ucitajKorpu();
    const idevi = korpa.map((stavka) => stavka.knjigaId);
    const [knjige, autori] = await Promise.all([
      idevi.length > 0 ? ucitaj("/knjige?" + upitPoId("id", idevi)) : [],
      ucitaj("/autori")
    ]);
    knjigeUKorpi = knjige;
    autoriKorpa = autori;

    const ispravljena = korpa
      .filter((stavka) => nadjiKnjigu(stavka.knjigaId) && nadjiKnjigu(stavka.knjigaId).naStanju > 0)
      .map((stavka) => ({ ...stavka, kolicina: Math.min(stavka.kolicina, nadjiKnjigu(stavka.knjigaId).naStanju) }));
    if (JSON.stringify(ispravljena) !== JSON.stringify(korpa)) {
      sacuvajKorpu(ispravljena);
      prikaziPoruku(porukaKorpa, "Korpa je usklađena sa stanjem u knjižari, jer neke knjige više nisu dostupne u traženoj količini.", "info");
    }
    prikaziKorpu();
  } catch (greska) {
    prikaziPoruku(porukaKorpa, greska.message);
  }
}
