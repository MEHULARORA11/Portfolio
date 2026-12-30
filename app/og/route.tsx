import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getSeason } from "@/features/providers/season/getSeason";
import { SEASONS } from "@/features/providers/season/seasons";
import { PROFILE_NAME, PROFILE_ROLE } from "@/lib/profile";

// Rendered once per build, so the accent is the season at deploy time.
export const dynamic = "force-static";

const size = { width: 1200, height: 630 };
const PORTRAIT = 340;

export async function GET() {
  const [portrait, logo, geist, geistSemiBold, instrument] = await Promise.all([
    readFile(join(process.cwd(), "public/pfp.jpg")),
    readFile(join(process.cwd(), "public/apple-touch-icon.png")),
    readFile(join(process.cwd(), "assets/fonts/Geist-Regular.ttf")),
    readFile(join(process.cwd(), "assets/fonts/Geist-SemiBold.ttf")),
    readFile(join(process.cwd(), "assets/fonts/InstrumentSerif-Italic.ttf")),
  ]);
  const { accent } = SEASONS[getSeason()];

  // Same crop as the hero portrait: scale 1.75 around 62% 38%.
  const photo = PORTRAIT * 1.75;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0a0b0e",
          color: "#f4f5f7",
          padding: "56px 72px",
          fontFamily: "Geist",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 26,
            color: "#aaaeb8",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <img
              src={`data:image/png;base64,${logo.toString("base64")}`}
              alt=""
              width={56}
              height={56}
              style={{ borderRadius: 12, marginRight: 18 }}
            />
            mehularora.dev
          </div>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: 14,
                backgroundColor: "#00d492",
                marginRight: 14,
              }}
            />
            Available for work
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingBottom: 28,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", width: 660 }}>
            <div
              style={{
                fontSize: 108,
                fontWeight: 600,
                lineHeight: 1.05,
                letterSpacing: "-0.055em",
              }}
            >
              {PROFILE_NAME}
            </div>
            <div
              style={{
                fontFamily: "Instrument Serif",
                fontStyle: "italic",
                fontSize: 78,
                lineHeight: 1.1,
                letterSpacing: "-0.025em",
                color: accent,
              }}
            >
              {PROFILE_ROLE}
            </div>
            <div
              style={{
                marginTop: 30,
                fontSize: 30,
                lineHeight: 1.45,
                letterSpacing: "-0.012em",
                color: "#aaaeb8",
              }}
            >
              Production-grade web, mobile and AI apps, concurrent systems and
              AI-driven agents.
            </div>
          </div>

          <div
            style={{
              display: "flex",
              padding: 6,
              borderRadius: PORTRAIT,
              border: "2px solid #272a31",
            }}
          >
            <div
              style={{
                display: "flex",
                position: "relative",
                width: PORTRAIT,
                height: PORTRAIT,
                borderRadius: PORTRAIT,
                overflow: "hidden",
              }}
            >
              <img
                src={`data:image/jpeg;base64,${portrait.toString("base64")}`}
                alt=""
                width={photo}
                height={photo}
                style={{
                  position: "absolute",
                  left: (PORTRAIT - photo) * 0.62,
                  top: (PORTRAIT - photo) * 0.38,
                  filter: "brightness(1.5) grayscale(1)",
                }}
              />
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: geist, weight: 400, style: "normal" },
        { name: "Geist", data: geistSemiBold, weight: 600, style: "normal" },
        { name: "Instrument Serif", data: instrument, weight: 400, style: "italic" },
      ],
    }
  );
}
