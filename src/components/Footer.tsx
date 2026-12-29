import { GRADES } from "@/lib/grade-definitions";

export function Footer() {
  return (
    <footer className="night-foot night-width">
      <strong>Skin Over Steel</strong>
      <nav aria-label="Footer">
        <a href="/methodology">Methodology</a>
        <a href="/disclosure">Disclosure</a>
        <a href="/privacy">Privacy</a>
        <a href="/corrections">Corrections</a>
      </nav>
      {GRADES.map(({grade, def}) => <span key={grade} hidden id={`grade-definition-${grade}`}>{def}</span>)}
    </footer>
  );
}
