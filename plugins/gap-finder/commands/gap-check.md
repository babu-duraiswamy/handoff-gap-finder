---
description: Run the handoff gap finder on a deal folder and summarise the gaps
argument-hint: <deal-folder> [--engine auto|offline|claude] [--out <dir>]
allowed-tools: Bash(python3 -m gapfinder:*), Bash(ls:*), Read
---

Run the handoff gap finder on the deal folder given in: $ARGUMENTS

Steps:

1. Confirm the working directory is the handoff-gap-finder repository (it contains `gapfinder/`). If it is not, say so and stop.
2. If no folder was given, ask for one and stop. Check that the folder exists with `ls`.
3. Run the CLI from the repository root. Use `--engine offline` unless the user asked for `claude`, or `ANTHROPIC_API_KEY` is set and the user asked for AI mode:

   ```bash
   python3 -m gapfinder <deal-folder> --engine offline --out output/<deal-folder-name>
   ```

   Pass any other flags the user gave through unchanged.
4. Read `output/<deal-folder-name>/result.json` and report:
   - the number of commitments, and how many fall in each status (Covered, Ambiguous, Not supported, Conflicts with policy, Not in reality base);
   - the top items that are not Covered, each with its one-line rationale and the question delivery must answer before kickoff;
   - the paths of `report.html` and `report.md` so the user can open them.
5. Do not edit the input documents or `config/reality_base.json`. If a status looks wrong, say which item and why, and leave the decision to the user.
