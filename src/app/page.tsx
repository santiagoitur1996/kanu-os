"use client";

import { ChapterRail } from "@/components/proposal/chapter-rail";
import { chapters } from "@/components/proposal/chapters";

export default function ProposalPage() {
  return (
    <main>
      <ChapterRail />
      {chapters.map((c) => (
        <div key={c.id}>{c.render({})}</div>
      ))}
    </main>
  );
}
