/** Monogramme d'AvecStudy, dessiné avec une lettre et les couleurs du site. */
export function EmblemeAvecStudy({ pixels }: { pixels: number }) {
  return (
    <div style={{
      width: "100%",
      height: "100%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "#81445b",
      borderRadius: pixels === 32 ? 7 : 0,
      color: "#ffffff",
      fontSize: Math.round(pixels * 0.60),
      fontWeight: 700,
    }}>
      A
    </div>
  );
}
