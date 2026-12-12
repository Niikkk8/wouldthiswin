"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { copy } from "@/lib/copy";
import { DEMO_ID } from "@/lib/demo/fixture";

/** What the server sends: seen while the session loads, and all there is without JavaScript. */
function Placeholder() {
  return (
    <>
      <SiteHeader />
      <main className="page-x pt-10 pb-16">
        <h1 className="max-w-[720px] text-[32px] leading-tight font-black tracking-[-0.04em]">
          {copy.seo.demo.title}
        </h1>
        <p className="mt-4 max-w-[520px] text-[18px] leading-snug text-text-muted">
          {copy.seo.demo.description}
        </p>
        <Link
          href={`/v/${DEMO_ID}`}
          className="mt-6 inline-block text-[15px] font-bold underline underline-offset-[6px]"
        >
          {copy.demo.verdictLink}
        </Link>
      </main>
    </>
  );
}

/** The sample session runs entirely in the browser, from the moment it opens. */
export const DemoLoader = dynamic(() => import("./demo-session").then((m) => m.DemoSession), {
  ssr: false,
  loading: Placeholder,
});
