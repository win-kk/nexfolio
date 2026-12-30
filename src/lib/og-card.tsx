type OgCardProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
};

export function OgCard({ eyebrow, title, subtitle }: OgCardProps) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#F4EFE6",
        color: "#1B1916",
        padding: "72px",
        border: "1px solid #1B1916",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", fontSize: 36, fontWeight: 400, letterSpacing: -0.5 }}>
          Nexfolio
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 18,
            letterSpacing: 2,
            textTransform: "uppercase",
            color: "#6B645C",
          }}
        >
          {eyebrow}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", fontSize: 72, fontWeight: 400, lineHeight: 1.05, letterSpacing: -2 }}>
          {title}
        </div>
        {subtitle ? (
          <div style={{ display: "flex", fontSize: 28, color: "#45403A", lineHeight: 1.3 }}>{subtitle}</div>
        ) : null}
      </div>
      <div style={{ display: "flex", height: 2, width: 80, background: "#B4502F" }} />
    </div>
  );
}

export const ogSize = { width: 1200, height: 630 };
