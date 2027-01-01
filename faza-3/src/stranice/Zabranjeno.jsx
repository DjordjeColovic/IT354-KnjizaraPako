import { KARTICA, LINK, klasaPoruke } from "../stilovi.js";

function Zabranjeno() {
  return (
    <>
      <div className={klasaPoruke("greska")}>Nemate pravo pristupa administratorskom panelu.</div>
      <p className={KARTICA}>
        Ova stranica je dostupna samo administratoru. <a href="/katalog" className={LINK}>Nazad na katalog</a>
      </p>
    </>
  );
}

export default Zabranjeno;
