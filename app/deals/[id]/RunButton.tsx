"use client";

import { useActionState } from "react";
import { runAnalysisAction, type ActionState } from "@/app/actions";

export default function RunButton({ dealId }: { dealId: string }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(runAnalysisAction, {});

  return (
    <form action={formAction}>
      <input type="hidden" name="dealId" value={dealId} />
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Analysing…" : "Run gap analysis"}
      </button>
      {pending && (
        <p className="progress" role="status">
          Reading the documents and checking each promise. This takes 30 to 60 seconds with Claude.
          Keep this page open.
        </p>
      )}
      {state.error && <p className="error">{state.error}</p>}
    </form>
  );
}
