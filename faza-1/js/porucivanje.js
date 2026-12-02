const porukaPorucivanje = document.getElementById("poruka");
const formaPorucivanje = document.getElementById("forma-porucivanje");
const dugmePotvrdi = document.getElementById("dugme-potvrdi");

const POSTANSKI_REGEX = /^\d{5}$/;
const TELEFON_PORUDZBINA_REGEX = /^06\d{7,8}$/;

const kupac = zahtevajPrijavu();
let knjigePorudzbine = [];

if (kupac) {
  prikaziZaglavlje("korpa");
  if (ucitajKorpu().length === 0) {
    window.location.replace("korpa.html");
  } else {
    document.getElementById("adresa").value = kupac.adresa || "";
    document.getElementById("grad").value = kupac.grad || "";
    document.getElementById("telefon").value = kupac.telefon || "";
    ucitajPregled();
  }
}

function izracunajIznose() {
  const korpa = ucitajKorpu();
  const medjuzbir = korpa.reduce((zbir, stavka) => {
    const knjiga = knjigePorudzbine.find((element) => element.id === stavka.knjigaId);
    return knjiga ? zbir + knjiga.cena * stavka.kolicina : zbir;
  }, 0);
  const dostava = izracunajDostavu(medjuzbir);
  return { medjuzbir, dostava, ukupno: medjuzbir + dostava };
}

function ucitajKnjigeIzKorpe() {
  return ucitaj("/knjige?" + upitPoId("id", ucitajKorpu().map((stavka) => stavka.knjigaId)));
}

async function ucitajPregled() {
  try {
    knjigePorudzbine = await ucitajKnjigeIzKorpe();
    const korpa = ucitajKorpu();
    document.getElementById("pregled-stavki").innerHTML = korpa
      .map((stavka) => {
        const knjiga = knjigePorudzbine.find((element) => element.id === stavka.knjigaId);
        return knjiga ? `<li>${ocisti(knjiga.naslov)} × ${stavka.kolicina} – ${formatCena(knjiga.cena * stavka.kolicina)}</li>` : "";
      })
      .join("");
    const iznosi = izracunajIznose();
    document.getElementById("medjuzbir").textContent = formatCena(iznosi.medjuzbir);
    document.getElementById("dostava").textContent = iznosi.dostava === 0 ? "besplatna" : formatCena(iznosi.dostava);
    document.getElementById("ukupno").textContent = formatCena(iznosi.ukupno);
  } catch (greska) {
    prikaziPoruku(porukaPorucivanje, greska.message);
  }
}

function proveriPodatke(podaci) {
  if (!podaci.adresa || !podaci.grad || !podaci.postanskiBroj || !podaci.telefon) {
    return "Popunite sva polja za dostavu.";
  }
  if (!POSTANSKI_REGEX.test(podaci.postanskiBroj)) {
    return "Poštanski broj mora da ima tačno 5 cifara.";
  }
  if (!TELEFON_PORUDZBINA_REGEX.test(podaci.telefon)) {
    return "Telefon mora da počinje sa 06 i da ima 9 ili 10 cifara.";
  }
  return "";
}

formaPorucivanje.addEventListener("submit", async (dogadjaj) => {
  dogadjaj.preventDefault();
  const podaci = {
    adresa: document.getElementById("adresa").value.trim(),
    grad: document.getElementById("grad").value.trim(),
    postanskiBroj: document.getElementById("postanski-broj").value.trim(),
    telefon: document.getElementById("telefon").value.replace(/\s/g, "")
  };
  const greskaUnosa = proveriPodatke(podaci);
  if (greskaUnosa) {
    prikaziPoruku(porukaPorucivanje, greskaUnosa);
    return;
  }

  dugmePotvrdi.disabled = true;
  try {
    knjigePorudzbine = await ucitajKnjigeIzKorpe();
    const korpa = ucitajKorpu();
    for (const stavka of korpa) {
      const knjiga = knjigePorudzbine.find((element) => element.id === stavka.knjigaId);
      if (!knjiga || knjiga.naStanju < stavka.kolicina) {
        prikaziPoruku(porukaPorucivanje, "Neke knjige više nisu dostupne u traženoj količini. Proverite korpu.");
        dugmePotvrdi.disabled = false;
        return;
      }
    }

    const iznosi = izracunajIznose();
    const porudzbina = await kreiraj("/porudzbine", {
      korisnikId: kupac.id,
      datum: new Date().toISOString(),
      status: "nova",
      ...podaci,
      dostava: iznosi.dostava,
      ukupno: iznosi.ukupno
    });

    const zahtevi = [];
    for (const stavka of korpa) {
      const knjiga = knjigePorudzbine.find((element) => element.id === stavka.knjigaId);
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
    window.location.href = "moje-porudzbine.html?poruka=poruceno";
  } catch (greska) {
    prikaziPoruku(porukaPorucivanje, greska.message);
    dugmePotvrdi.disabled = false;
  }
});
