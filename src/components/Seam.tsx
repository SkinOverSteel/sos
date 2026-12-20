const digits = ["-----", ".----", "..---", "...--", "....-", ".....", "-....", "--...", "---..", "----."];

export function Seam({ step }: { step: string }) {
  return (
    <div className="sos-seam" aria-hidden="true">
      {Array.from(step, (digit, index) => (
        <span key={index}>
          {Array.from(digits[Number(digit)], (mark, position) => (
            <i key={position} className={mark === "-" ? "sos-seam__dash" : "sos-seam__dot"} />
          ))}
        </span>
      ))}
    </div>
  );
}
