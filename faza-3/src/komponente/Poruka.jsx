import { klasaPoruke } from "../stilovi.js";

function Poruka({ poruka }) {
  if (!poruka) {
    return null;
  }
  return <div className={klasaPoruke(poruka.tip)}>{poruka.tekst}</div>;
}

export default Poruka;
