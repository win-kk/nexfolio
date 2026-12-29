"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#FBF7EE", color: "#171717", fontFamily: "Segoe UI, sans-serif" }}>
        <main style={{ maxWidth: 720, margin: "0 auto", padding: "96px 24px" }}>
          <p style={{ letterSpacing: "0.16em", textTransform: "uppercase", fontWeight: 700, fontSize: 12 }}>Something went wrong</p>
          <h1 style={{ fontSize: 48, lineHeight: 1.05, margin: "12px 0" }}>Nexfolio hit a snag.</h1>
          <p style={{ fontSize: 16, lineHeight: 1.6, color: "#625D55" }}>
            The application could not recover this view. Try again, or reload the home page.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 24,
              minHeight: 40,
              border: "2px solid #171717",
              borderRadius: 999,
              background: "#F47BB5",
              padding: "10px 18px",
              fontWeight: 800,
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
