"use client";

import { useState } from "react";
import { createDeal } from "../../actions";

const KINDS = [
  { value: "pitch", label: "Sales pitch deck" },
  { value: "rfp", label: "RFP response" },
  { value: "sow", label: "SOW draft" },
  { value: "notes", label: "Sales call notes" },
  { value: "architecture", label: "Architecture doc (delivery)" },
  { value: "delivery", label: "Delivery notes" },
  { value: "other", label: "Other" },
];

type Doc = { name: string; kind: string; text: string };

export default function NewDealForm() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function addFiles(files: FileList | null) {
    if (!files) return;
    const added: Doc[] = [];
    for (const f of Array.from(files)) {
      if (!/\.(md|txt)$/i.test(f.name)) {
        setError(`${f.name} skipped: only .md and .txt files are supported.`);
        continue;
      }
      added.push({ name: f.name, kind: guessKind(f.name), text: await f.text() });
    }
    setDocs((prev) => [...prev, ...added]);
  }

  function setKind(i: number, kind: string) {
    setDocs((prev) => prev.map((d, j) => (j === i ? { ...d, kind } : d)));
  }

  function remove(i: number) {
    setDocs((prev) => prev.filter((_, j) => j !== i));
  }

  return (
    <form action={createDeal} onSubmit={(e) => { if (docs.length === 0) { e.preventDefault(); setError("Add at least one document."); } }}>
      <label htmlFor="alias">Deal name</label>
      <input id="alias" name="alias" placeholder="e.g. harbor-health-demo" required pattern="[a-zA-Z0-9_-]{2,60}" />
      <p className="muted">Use fictional or anonymised names only.</p>

      <label htmlFor="files">Documents (.md or .txt)</label>
      <input id="files" type="file" multiple accept=".md,.txt,text/markdown,text/plain" onChange={(e) => addFiles(e.target.files)} />

      {docs.length > 0 && (
        <div className="card">
          {docs.map((d, i) => (
            <div className="row" key={`${d.name}-${i}`} style={{ marginBottom: 8 }}>
              <span style={{ flex: "2 1 220px" }}>{d.name}</span>
              <select value={d.kind} onChange={(e) => setKind(i, e.target.value)} aria-label={`Kind for ${d.name}`}>
                {KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
              </select>
              <button type="button" className="btn ghost" onClick={() => remove(i)}>Remove</button>
            </div>
          ))}
        </div>
      )}

      <input type="hidden" name="docs" value={JSON.stringify(docs)} />
      {error && <p className="error">{error}</p>}
      <p className="muted">Promise sources (pitch, RFP, SOW, notes) are checked for commitments. Architecture and delivery documents are the delivery side the commitments are checked against.</p>
      <button className="btn" type="submit">Create deal</button>
    </form>
  );
}

function guessKind(name: string): string {
  const n = name.toLowerCase();
  if (n.includes("rfp")) return "rfp";
  if (n.includes("pitch") || n.includes("deck") || n.includes("proposal")) return "pitch";
  if (n.includes("sow")) return "sow";
  if (n.includes("arch")) return "architecture";
  if (n.includes("deliver") || n.includes("handoff")) return "delivery";
  if (n.includes("note") || n.includes("call")) return "notes";
  return "other";
}
