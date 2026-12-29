export function BrandMark({ size }: { size: number }) {
  const radius = Math.round(size * 0.22);
  const inset = Math.round(size * 0.12);
  const dot = Math.round(size * 0.16);

  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#FBF7EE",
        border: `${Math.max(2, Math.round(size * 0.06))}px solid #171717`,
        borderRadius: radius,
      }}
    >
      <div
        style={{
          width: size - inset * 2,
          height: size - inset * 2,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "flex-start",
          background: "#F47BB5",
          borderRadius: Math.round(radius * 0.7),
          padding: Math.round(size * 0.12),
        }}
      >
        <div
          style={{
            width: dot,
            height: dot,
            borderRadius: 999,
            background: "#171717",
          }}
        />
      </div>
    </div>
  );
}
