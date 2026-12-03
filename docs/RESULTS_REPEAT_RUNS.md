# Results: five runs per deal, via subAPI (Claude)

Run with `python3 -m eval.repeat_runs --runs 5 --engine claude` on 5 fictional deals.
Route: subAPI gateway, Claude CLI on a personal subscription. Model: `claude` (default: sonnet, low effort).
Labels are the team's own judgement (`eval/labels_*.json`), not validated by sales.

## Accuracy against labels

| Deal | Via subAPI: mean (range) | Rules-only baseline | Avg labelled items not extracted |
|---|---|---|---|
| Fabrikam | 59.6% (43–71) | 86% | 1.6 |
| Green Grid Energy | 77% (57–88) | 33% | 2.0 |
| Harbor Health | 77.4% (67–90) | 70% | 1.2 |
| Lumen Credit Union | 71% (64–78) | 64% | 2.8 |
| Northwind | 73.4% (70–78) | 100%* | 2.6 |
| **Overall** | **71.7%** | **70.6%** | |

\* Northwind was used while writing the rules, so its rules-only score is optimistic.

## What stood out

- **Stability is low.** 23 of 54 labelled items were correct in every run. 14 were correct in some runs
  only. 17 were never correct, mostly because the item was not extracted at all.
- **High-risk items were missed in some runs.** "Works offline" (Harbor Health) was never caught.
  "Store associate app" (Northwind) was never caught. The tablet app (Harbor Health) and the
  "every second" map update (Fabrikam) were each missed in at least one run.
- **Runs are slow.** 28 to 42 seconds per deal, mostly in the judgement step.
- **Overall, the AI route is no better than the rules on these labels.** It is better on Green Grid,
  where the rules over-flag, and worse on Fabrikam.

## What this does not tell us

- Results are via subAPI. Direct API results could differ, and we have not measured that.
- Five runs per deal is enough to see instability, not to estimate accuracy precisely.
- Labels were written by one person. Sales and delivery have not reviewed them.

## Implication

Do not present these scores as the tool's accuracy. Before relying on the AI route, improve the
extraction step (it misses items most often) and rerun. Keep any high-risk item that is missed in
any run as a visible review item, not a silent miss.
