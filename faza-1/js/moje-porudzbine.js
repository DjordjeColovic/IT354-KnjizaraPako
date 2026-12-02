const porukaPorudzbine = document.getElementById("poruka");
const listaPorudzbina = document.getElementById("lista-porudzbina");

const vlasnik = zahtevajPrijavu();
let mojePorudzbine = [];
let sveStavke = [];
let knjigeIzPorudzbina = [];

if (vlasnik) {
  prikaziZaglavlje("porudzbine");
  prikaziPorukuIzAdrese(porukaPorudzbine);
  ucitajPorudzbine();
}

function prikaziPorudzbine() {
  if (mojePorudzbine.length === 0) {
    listaPorudzbina.innerHTML = `<p class="kartica prazno">Još nemate porudžbina. <a href="katalog.html">Pogledajte katalog</a></p>`;
    return;
  }

  listaPorudzbina.innerHTML = mojePorudzbine
    .map((porudzbina) => {
      const stavke = sveStavke.filter((stavka) => stavka.porudzbinaId === porudzbina.id);
      const spisak = stavke
        .map((stavka) => {
          const knjiga = knjigeIzPorudzbina.find((element) => element.id === stavka.knjigaId);
          const naslov = knjiga ? ocisti(knjiga.naslov) : "Knjiga više nije u ponudi";
          return `<li>${naslov} × ${stavka.kolicina} – ${formatCena(stavka.cena * stavka.kolicina)}</li>`;
        })
        .join("");
      const otkazi = porudzbina.status === "nova"
        ? `<button type="button" class="dugme dugme-opasno dugme-malo" onclick="otkaziPorudzbinu(${porudzbina.id})">Otkaži porudžbinu</button>`
        : "";
      return `
        <article class="kartica">
          <div class="porudzbina-zaglavlje">
            <div>
              <h2>Porudžbina #${porudzbina.id}</h2>
              <span class="napomena">${formatDatum(porudzbina.datum)} · ${ocisti(porudzbina.adresa)}, ${ocisti(porudzbina.grad)}</span>
            </div>
            <span class="status status-${porudzbina.status}">${porudzbina.status}</span>
          </div>
          <ul class="porudzbina-stavke">${spisak}</ul>
          <div class="porudzbina-zaglavlje">
            <span>Dostava: ${porudzbina.dostava === 0 ? "besplatna" : formatCena(porudzbina.dostava)} · <strong>Ukupno: ${formatCena(porudzbina.ukupno)}</strong></span>
            ${otkazi}
          </div>
        </article>
      `;
    })
    .join("");
}

async function otkaziPorudzbinu(id) {
  if (!confirm("Da li ste sigurni da želite da otkažete porudžbinu?")) {
    return;
  }
  try {
    const porudzbina = await ucitaj("/porudzbine/" + id);
    if (porudzbina.status !== "nova") {
      prikaziPoruku(porukaPorudzbine, "Porudžbina je već poslata i ne može da se otkaže.");
      await ucitajPorudzbine();
      return;
    }
    await promeni("/porudzbine/" + id, { status: "otkazana" });
    const stavke = sveStavke.filter((stavka) => stavka.porudzbinaId === id);
    const knjige = await ucitaj("/knjige?" + upitPoId("id", stavke.map((stavka) => stavka.knjigaId)));
    await Promise.all(
      stavke.map((stavka) => {
        const knjiga = knjige.find((element) => element.id === stavka.knjigaId);
        return promeni("/knjige/" + knjiga.id, { naStanju: knjiga.naStanju + stavka.kolicina });
      })
    );
    prikaziPoruku(porukaPorudzbine, "Porudžbina #" + id + " je otkazana.", "uspeh");
    await ucitajPorudzbine();
  } catch (greska) {
    prikaziPoruku(porukaPorudzbine, greska.message);
  }
}

async function ucitajPorudzbine() {
  try {
    const porudzbine = await ucitaj("/porudzbine?korisnikId=" + vlasnik.id);
    mojePorudzbine = porudzbine.sort((a, b) => new Date(b.datum) - new Date(a.datum));
    if (porudzbine.length > 0) {
      sveStavke = await ucitaj("/stavke?" + upitPoId("porudzbinaId", porudzbine.map((porudzbina) => porudzbina.id)));
      knjigeIzPorudzbina = await ucitaj("/knjige?" + upitPoId("id", sveStavke.map((stavka) => stavka.knjigaId)));
    }
    prikaziPorudzbine();
  } catch (greska) {
    prikaziPoruku(porukaPorudzbine, greska.message);
  }
}
