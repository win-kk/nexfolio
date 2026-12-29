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
        background: "#FBF7EE",
        color: "#171717",
        padding: "72px",
        border: "16px solid #171717",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", fontSize: 28, fontWeight: 700, letterSpacing: -1 }}>
          NEXFOLIO
          <span style={{ color: "#F47BB5" }}>.</span>
        </div>
        <div
          style={{
            display: "flex",
            background: "#F7D96B",
            border: "3px solid #171717",
            borderRadius: 999,
            padding: "8px 18px",
            fontSize: 22,
            fontWeight: 700,
          }}
        >
          {eyebrow}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", fontSize: 72, fontWeight: 650, lineHeight: 1.05, letterSpacing: -2 }}>
          {title}
        </div>
        {subtitle ? (
          <div style={{ display: "flex", fontSize: 32, color: "#625D55", lineHeight: 1.3 }}>{subtitle}</div>
        ) : null}
      </div>
      <div style={{ display: "flex", height: 10, width: 120, background: "#F47BB5", borderRadius: 999 }} />
    </div>
  );
}

export const ogSize = { width: 1200, height: 630 };
