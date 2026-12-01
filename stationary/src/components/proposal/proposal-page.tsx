"use client";

import { chapters } from "./chapters";

export function ProposalChapters() {
  return (
    <>
      {chapters.map((c) => (
        <div key={c.id}>{c.render({})}</div>
      ))}
    </>
  );
}
