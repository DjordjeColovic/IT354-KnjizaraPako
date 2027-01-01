import { KARTICA, NASLOV, LINK } from "../stilovi.js";

function NePostoji() {
  return (
    <div className={KARTICA}>
      <h1 className={NASLOV}>Stranica ne postoji</h1>
      <p>
        Adresa koju ste otvorili ne postoji. <a href="/" className={LINK}>Nazad na početnu</a>
      </p>
    </div>
  );
}

export default NePostoji;
