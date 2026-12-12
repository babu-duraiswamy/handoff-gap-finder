# gap-finder plugin

A Claude Code plugin that wraps the handoff gap finder in this repository.

It adds:

- `/gap-finder:gap-check <deal-folder>`: runs the CLI and summarises the gaps.
- A `handoff-gap-review` skill, so Claude uses the tool when asked about SOW deliverability.

## Requirements

- Run Claude Code from a checkout of this repository. The command calls `python3 -m gapfinder`,
  which must be importable from the working directory. The plugin does not bundle the Python code.
- Python 3 (standard library only).
- `ANTHROPIC_API_KEY` only for `--engine claude`. The default offline engine needs no key.

## Install locally

From the repository root:

```bash
claude plugin marketplace add ./
claude plugin install gap-finder@handoff-gap-finder
```

Then, in a Claude Code session started in this repository:

```bash
/gap-finder:gap-check samples/northwind
```

## Layout

```
plugins/gap-finder/
  .claude-plugin/plugin.json
  commands/gap-check.md
  skills/handoff-gap-review/SKILL.md
```
