function Poruka({ poruka }) {
  if (!poruka) {
    return null;
  }
  return <div className={"poruka poruka-" + poruka.tip}>{poruka.tekst}</div>;
}

export default Poruka;
