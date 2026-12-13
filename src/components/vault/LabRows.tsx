import type { LabEntry } from "@/db/schema";

/**
 * Lab results as the member received them: name, value, unit, date. Values
 * are free text ("<0.5", "312") because we record, we don't interpret.
 * Existing rows plus three blank ones; a blank row is ignored on save.
 */
export function LabRows({ prefix, labs }: { prefix: string; labs: LabEntry[] }) {
  const rows = [...labs, ...Array.from({ length: 3 }, () => ({ name: "", value: "", unit: "", date: "" }))];
  return (
    <table className="sos-vault__labs">
      <caption className="sos-label" style={{ textAlign: "left" }}>Labs, as reported</caption>
      <thead>
        <tr>
          <th scope="col">Test</th>
          <th scope="col">Result</th>
          <th scope="col">Unit</th>
          <th scope="col">Drawn</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((l, i) => (
          <tr key={i}>
            <td><input aria-label={`Test ${i + 1}`} name={`${prefix}_name`} defaultValue={l.name} maxLength={60} className="sos-field" placeholder={i === 0 ? "Total testosterone" : ""} /></td>
            <td><input aria-label={`Result ${i + 1}`} name={`${prefix}_value`} defaultValue={l.value} maxLength={40} className="sos-field" /></td>
            <td><input aria-label={`Unit ${i + 1}`} name={`${prefix}_unit`} defaultValue={l.unit} maxLength={20} className="sos-field" placeholder={i === 0 ? "ng/dL" : ""} /></td>
            <td><input aria-label={`Date drawn ${i + 1}`} name={`${prefix}_date`} type="date" defaultValue={l.date} className="sos-field" /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
