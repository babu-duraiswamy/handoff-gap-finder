---
name: handoff-gap-review
description: Use when the user asks whether a sales deal's promises (SOW, proposal, sales call notes) can be delivered, asks for a pre-sales to delivery handoff review, or asks what gaps or risks a SOW has against the organisation's capabilities and constraints.
---

# Handoff gap review

The gap finder reads a deal folder, lists each commitment the vendor made, and rates each one
against `config/reality_base.json` (capabilities, standing constraints, past issues).

## When to use

- The user shares a deal folder or SOW draft and asks what delivery can actually build.
- The user asks what to check before kickoff, or what SOW wording is safe.

## How to run it

Use the `/gap-finder:gap-check <deal-folder>` command when it is available. Otherwise run, from the repository root:

```bash
python3 -m gapfinder <deal-folder> --engine offline --out output/<name>
```

Use `--engine claude` only when `ANTHROPIC_API_KEY` is set and the user asks for AI assessment.

## Rules for reading the results

- A verbal-only promise is never "Covered". Treat it as Ambiguous until it appears in the SOW.
- Files whose names start with `delivery_` or `internal_` are internal context, not vendor promises.
- Give the user the questions for delivery and the safer SOW wording from the report, not only the status.
- Never change the input documents or the reality base to make a gap disappear.
