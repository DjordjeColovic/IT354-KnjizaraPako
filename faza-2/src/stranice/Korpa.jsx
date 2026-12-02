import { useState, useEffect } from "react";
import Poruka from "../komponente/Poruka.jsx";
import StavkaKorpe from "../komponente/StavkaKorpe.jsx";
import ZbirKorpe from "../komponente/ZbirKorpe.jsx";
import { ucitaj } from "../api.js";
import { greska, izracunajDostavu, upitPoId } from "../pomocne.js";

function Korpa({ korpa, postaviKorpu, promeniKolicinu, ukloniIzKorpe }) {
  const [knjige, setKnjige] = useState([]);
  const [autori, setAutori] = useState([]);
  const [ucitano, setUcitano] = useState(false);
  const [poruka, setPoruka] = useState(null);

  useEffect(() => {
    async function ucitajKorpu() {
      try {
        const idevi = korpa.map((stavka) => stavka.knjigaId);
        const [knjigeKorpe, sviAutori] = await Promise.all([
          idevi.length > 0 ? ucitaj("/knjige?" + upitPoId("id", idevi)) : [],
          ucitaj("/autori")
        ]);
        setKnjige(knjigeKorpe);
        setAutori(sviAutori);
        setUcitano(true);

        const ispravljena = korpa
          .filter((stavka) => {
            const knjiga = knjigeKorpe.find((element) => element.id === stavka.knjigaId);
            return knjiga && knjiga.naStanju > 0;
          })
          .map((stavka) => {
            const knjiga = knjigeKorpe.find((element) => element.id === stavka.knjigaId);
            return { ...stavka, kolicina: Math.min(stavka.kolicina, knjiga.naStanju) };
          });
        if (JSON.stringify(ispravljena) !== JSON.stringify(korpa)) {
          postaviKorpu(ispravljena);
          setPoruka({ tekst: "Korpa je usklađena sa stanjem u knjižari, jer neke knjige više nisu dostupne u traženoj količini.", tip: "info" });
        }
      } catch (e) {
        setPoruka(greska(e.message));
      }
    }
    ucitajKorpu();
  }, []);

  function nadjiKnjigu(id) {
    return knjige.find((knjiga) => knjiga.id === id);
  }

  const stavke = korpa.filter((stavka) => nadjiKnjigu(stavka.knjigaId));
  const medjuzbir = stavke.reduce((zbir, stavka) => zbir + nadjiKnjigu(stavka.knjigaId).cena * stavka.kolicina, 0);
  const dostava = izracunajDostavu(medjuzbir);

  return (
    <>
      <Poruka poruka={poruka} />
      <h1>Korpa</h1>

      <div className="korpa-raspored">
        <section className="kartica">
          {!ucitano && !poruka && <p className="prazno">Učitavanje...</p>}
          {ucitano && stavke.length === 0 && (
            <p className="prazno">
              Korpa je prazna. <a href="/katalog">Pogledajte katalog</a>
            </p>
          )}
          {stavke.map((stavka) => {
            const knjiga = nadjiKnjigu(stavka.knjigaId);
            return (
              <StavkaKorpe
                key={stavka.knjigaId}
                stavka={stavka}
                knjiga={knjiga}
                autor={autori.find((autor) => autor.id === knjiga.autorId)}
                promeniKolicinu={promeniKolicinu}
                ukloniIzKorpe={ukloniIzKorpe}
                setPoruka={setPoruka}
              />
            );
          })}
        </section>

        <aside className="kartica">
          <h2>Pregled</h2>
          <ZbirKorpe medjuzbir={medjuzbir} dostava={dostava} />
          <p className="napomena">Dostava je besplatna za porudžbine od 3000 din. Plaćanje je pouzećem.</p>
          {stavke.length > 0 && (
            <a href="/porucivanje" className="dugme">Nastavi na poručivanje</a>
          )}
        </aside>
      </div>
    </>
  );
}

export default Korpa;
