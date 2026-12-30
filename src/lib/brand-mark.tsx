export function BrandMark({ size }: { size: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#F4EFE6",
        border: `${Math.max(1, Math.round(size * 0.04))}px solid #1B1916`,
        color: "#1B1916",
        fontSize: Math.round(size * 0.52),
        fontFamily: "Georgia, serif",
        lineHeight: 1,
      }}
    >
      N
    </div>
  );
}
