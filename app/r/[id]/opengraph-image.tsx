import { ImageResponse } from "next/og";
import { copy, fill } from "@/lib/copy";
import { ogFonts } from "@/lib/og-fonts";
import { loadPublicReport } from "@/lib/public-scan";

// The link preview for a repo check: the repo and how much there is to fix.
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = copy.publicReport.metaTitle;

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const report = await loadPublicReport((await params).id).catch(() => null);
  if (!report) return new Response("Not found", { status: 404 });
  const problems = report.findings.filter((f) => f.outcome !== "pass").length;
  const R = copy.publicReport;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background: "#0A0A0B",
        color: "#F4F4F2",
        fontFamily: "Archivo",
      }}
    >
      <div style={{ fontSize: 30, fontFamily: "JetBrains Mono", color: "#8A8A8E" }}>
        {R.eyebrow}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <div style={{ fontSize: 68, fontWeight: 900, wordBreak: "break-all" }}>{report.repo}</div>
        <div style={{ fontSize: 44, fontWeight: 800, color: "#F5A524" }}>
          {problems ? fill(R.findings, { n: problems }) : R.noneShort}
        </div>
      </div>
      <div style={{ fontSize: 34, fontWeight: 900 }}>{copy.landing.headline.join(" ")}</div>
    </div>,
    { ...size, fonts: await ogFonts() },
  );
}
