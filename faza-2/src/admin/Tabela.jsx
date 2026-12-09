function Tabela({ zaglavlja, redovi, tekstPrazno }) {
  if (redovi.length === 0) {
    return <p className="prazno">{tekstPrazno}</p>;
  }
  return (
    <table>
      <thead>
        <tr>
          {zaglavlja.map((naslov, indeks) => (
            <th key={indeks}>{naslov}</th>
          ))}
        </tr>
      </thead>
      <tbody>{redovi}</tbody>
    </table>
  );
}

export default Tabela;
