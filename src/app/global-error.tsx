"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#F4EFE6", color: "#1B1916", fontFamily: "Georgia, serif" }}>
        <main style={{ maxWidth: 720, margin: "0 auto", padding: "96px 24px" }}>
          <p style={{ letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 500, fontSize: 12, fontFamily: "ui-monospace, monospace", color: "#6B645C" }}>Something went wrong</p>
          <h1 style={{ fontSize: 48, lineHeight: 1.05, margin: "12px 0", fontWeight: 400 }}>Nexfolio hit a snag.</h1>
          <p style={{ fontSize: 16, lineHeight: 1.6, color: "#45403A", fontFamily: "ui-sans-serif, sans-serif" }}>
            The application could not recover this view. Try again, or reload the home page.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 24,
              minHeight: 40,
              border: "1px solid transparent",
              borderRadius: 999,
              background: "#B4502F",
              color: "#FBF8F2",
              padding: "10px 18px",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
