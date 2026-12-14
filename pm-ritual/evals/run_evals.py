"""Eval runner. Run from the pm-ritual folder:

  python3 -m evals.run_evals           # rules baseline, no key needed
  python3 -m evals.run_evals --llm     # LLM layer, needs ANTHROPIC_API_KEY

Metrics, per fixture:
  morning_recall      expected open loops found / expected (baseline-scoreable items only in baseline mode)
  morning_precision   found loops that match an expected loop / found loops
  citation_validity   found loops whose evidence is a real substring of that meeting's notes
  must_not_close      tagged actions that a later note closes must NOT appear as open
  friday_top3         overlap of the top 3 priorities with the expected top 3

Exits non-zero if any threshold fails, so it can gate a prompt change in CI.
"""
import argparse
import json
import sys
from pathlib import Path

from ritual import cli

FIXTURES = Path(__file__).parent / "fixtures"
THRESHOLDS = {
    "morning_recall": 0.8,
    "morning_precision": 0.8,
    "citation_validity": 1.0,
    "must_not_close": 1.0,
    "friday_top3": 0.67,
}


def _norm(s):
    return " ".join(s.split()).lower()


def _matches(expected, loop):
    if "id" in expected:
        return loop.get("action_id") == expected["id"]
    return (loop.get("source_meeting") == expected["source_meeting"]
            and expected["contains"].lower() in loop.get("text", "").lower())


def score_morning(case, out, data, mode):
    expected = case["expected"]["open_loops"]
    found = out.get("open_loops", [])
    scoreable = [e for e in expected if mode == "llm" or e.get("baseline", True)]

    recall = (sum(any(_matches(e, l) for l in found) for e in scoreable) / len(scoreable)) if scoreable else 1.0
    precision = (sum(any(_matches(e, l) for e in expected) for l in found) / len(found)) if found else 0.0

    notes_by_meeting = {m["id"]: _norm(m.get("notes") or "") for m in data["meetings"]}
    valid = [l for l in found if _norm(l.get("evidence", "")) and
             _norm(l["evidence"]) in notes_by_meeting.get(l.get("source_meeting"), "")]
    citation = len(valid) / len(found) if found else 1.0

    closed_ids = set(case["expected"].get("must_not_close", []))
    leaked = [l for l in found if l.get("action_id") in closed_ids]
    not_closed = 1.0 if not leaked else 0.0

    return {
        "morning_recall": recall,
        "morning_precision": precision,
        "citation_validity": citation,
        "must_not_close": not_closed,
    }


def score_friday(case, out):
    expected = set(case["expected"]["top3"])
    got = [p["id"] for p in out.get("priorities", [])][:3]
    return {"friday_top3": len(expected & set(got)) / len(expected), "_got": got}


def main(argv=None):
    p = argparse.ArgumentParser()
    p.add_argument("--llm", action="store_true")
    a = p.parse_args(argv)
    mode = "llm" if a.llm else "baseline"

    per_case, failures = {}, []
    for path in sorted(FIXTURES.glob("*.json")):
        case = json.loads(path.read_text(encoding="utf-8"))
        data = case["input"]
        try:
            out, _ = cli.run(case["ritual"], data, use_llm=a.llm)
        except Exception as exc:  # report and keep going; a crash is a failed case
            failures.append(f"{path.name}: {exc}")
            continue
        if case["ritual"] == "morning":
            scores = score_morning(case, out, data, mode)
        else:
            scores = score_friday(case, out)
        per_case[path.name] = scores

    print(f"mode={mode}")
    for name, scores in per_case.items():
        shown = {k: round(v, 2) for k, v in scores.items() if not k.startswith("_")}
        print(f"  {name}: {shown}")

    # Aggregate: average each metric across the cases that report it.
    agg = {}
    for scores in per_case.values():
        for k, v in scores.items():
            if not k.startswith("_"):
                agg.setdefault(k, []).append(v)
    print("aggregate:")
    for metric, values in agg.items():
        avg = sum(values) / len(values)
        threshold = THRESHOLDS[metric]
        ok = avg >= threshold
        if not ok:
            failures.append(f"{metric}={avg:.2f} < {threshold}")
        print(f"  {metric:18} {avg:.2f}  (threshold {threshold})  {'PASS' if ok else 'FAIL'}")

    for f in failures:
        print("ERROR:", f)
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
