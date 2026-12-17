import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { PROFILE_ROLE, PROFILE_TITLE } from "@/lib/profile";

export const alt = PROFILE_TITLE;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const pfpPromise = readFile(join(process.cwd(), "public/pfp.png"));

export default async function Image() {
  const pfpBuffer = await pfpPromise;
  const pfpSrc = `data:image/png;base64,${pfpBuffer.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0a0a0a",
          color: "#ededed",
          padding: "56px 64px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Subtle radial glow */}
        <div
          style={{
            position: "absolute",
            top: "-180px",
            right: "-120px",
            width: "640px",
            height: "640px",
            borderRadius: "9999px",
            background:
              "radial-gradient(circle, rgba(217, 130, 43, 0.22) 0%, rgba(217, 130, 43, 0.04) 45%, transparent 70%)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-220px",
            left: "-140px",
            width: "560px",
            height: "560px",
            borderRadius: "9999px",
            background:
              "radial-gradient(circle, rgba(156, 201, 232, 0.14) 0%, rgba(156, 201, 232, 0.02) 45%, transparent 70%)",
            display: "flex",
          }}
        />

        {/* Top Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 18px",
              borderRadius: "9999px",
              border: "1px solid #262626",
              backgroundColor: "#111111",
              fontSize: 17,
              color: "#d4d4d4",
              letterSpacing: "0.03em",
            }}
          >
            <div
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "9999px",
                backgroundColor: "#22c55e",
                marginRight: "10px",
                display: "flex",
              }}
            />
            AVAILABLE FOR WORK
          </div>

          <div
            style={{
              display: "flex",
              fontSize: 22,
              color: "#a3a3a3",
              letterSpacing: "-0.01em",
            }}
          >
            mehularora.dev
          </div>
        </div>

        {/* Center Content */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              maxWidth: "780px",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 22,
                fontWeight: 600,
                color: "#d9822b",
                letterSpacing: "0.01em",
                marginBottom: "14px",
              }}
            >
              {PROFILE_ROLE}
            </div>

            <div
              style={{
                display: "flex",
                fontSize: 74,
                fontWeight: 700,
                letterSpacing: "-0.03em",
                lineHeight: 1.05,
                color: "#ffffff",
                marginBottom: "22px",
              }}
            >
              Mehul Arora
            </div>

            <div
              style={{
                display: "flex",
                fontSize: 28,
                lineHeight: 1.4,
                color: "#a3a3a3",
                letterSpacing: "-0.01em",
              }}
            >
              Building scalable backend systems, full-stack web apps, and
              AI-driven agents.
            </div>
          </div>

          {/* Profile Avatar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "212px",
              height: "212px",
              borderRadius: "9999px",
              border: "3px solid rgba(217, 130, 43, 0.55)",
              backgroundColor: "#141414",
              overflow: "hidden",
              flexShrink: 0,
            }}
          >
            <img
              src={pfpSrc}
              alt="Mehul Arora"
              width={216}
              height={216}
              style={{
                width: "216px",
                height: "216px",
                borderRadius: "9999px",
                objectFit: "cover",
              }}
            />
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            paddingTop: "24px",
            borderTop: "1px solid #262626",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
            }}
          >
            {["Next.js", "TypeScript", "Node.js", "PostgreSQL", "AI Agents"].map(
              (item) => (
                <div
                  key={item}
                  style={{
                    display: "flex",
                    padding: "8px 16px",
                    borderRadius: "9999px",
                    backgroundColor: "#141414",
                    border: "1px solid #262626",
                    color: "#d4d4d4",
                    fontSize: 18,
                    marginRight: "12px",
                  }}
                >
                  {item}
                </div>
              )
            )}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: 18,
              color: "#737373",
            }}
          >
            github.com/MEHULARORA11
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
