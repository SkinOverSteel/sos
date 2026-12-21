export function EmergencyNotice({ ring = false }: { ring?: boolean }) {
  return (
    <div
      role="alert"
      id={ring ? "ring-emergency" : "four-hour-emergency"}
      style={{
        border: "2px solid var(--sos-emergency)",
        background: "var(--sos-emergency-glow)",
        borderRadius: "var(--sos-radius)",
        padding: "clamp(10px, 3vw, 18px) clamp(12px, 3vw, 20px)",
        marginBottom: "28px",
        fontFamily: "var(--sos-sans)",
        color: "var(--sos-text-hi)",
      }}
    >
      <p style={{ fontSize: "clamp(20px, 3vw, 26px)", fontWeight: 700, lineHeight: 1.25 }}>
        {ring
          ? "Can’t get a ring off your penis? Go to the nearest emergency department now."
          : "Erection lasting 4 hours or longer, or severe pain sooner? Go to the nearest emergency department now."}
      </p>
      <p style={{ fontSize: "17px", lineHeight: 1.5, marginTop: "10px" }}>
        {ring
          ? "Go even if it doesn’t hurt. Don’t wait for swelling or a color change. Don’t try to cut it off yourself."
          : "If you have sickle cell disease and a painful erection lasting more than an hour, go now. Don’t delay care to try a home remedy or wait for a callback."}
      </p>
    </div>
  );
}
