---
name: context-efficiency
description: >-
  Minimizes unnecessary token and context consumption during research, editing,
  and verification. Use this skill on any task involving large files, broad
  codebases, noisy command outputs, or multi-step workflows.
---

# Context Efficiency Guidelines

Keep context lean and token usage low without sacrificing accuracy.

## 1. Read Only Relevant Files and Line Ranges
- Open only files directly required by the current task; skip unrelated assets, backups (e.g., `index .html`), and generated data files (`data/*.json`) unless the task specifically inspects them.
- On large files such as `index.html` (~12,600+ lines), always pass targeted `StartLine` and `EndLine` ranges instead of reading the whole file.
- Avoid re-reading lines that are already in the current conversation context unless they changed.

## 2. Search Before Reading
- Use targeted search (`Select-String` in PowerShell, grep, or symbol search) to locate exact line numbers, function names, IDs, or tokens first—then inspect only the narrow slice around the match.
- Truncate long matching lines in search output (e.g., `Substring(0, 120)`) so minified single-line arrays or JSON blobs do not flood context.
- For bulk/mechanical transformations on large files, prefer a short script over pulling hundreds of lines into context.

## 3. Summarize Repetitive or Long Outputs
- Limit verbose command output at the source (`Select-Object -First`, counts, exit codes, or filtered errors) instead of printing full logs, full JSON dumps, or repetitive stack lines.
- When reporting findings or verification results, write a concise summary (key counts, pass/fail, exact error) rather than pasting repetitive raw output.

## 4. Track Long Tasks with Short Notes
- For multi-step tasks (3+ steps), maintain a brief checklist (`update_steps`) and 1–2 sentence transition notes recording what finished and what comes next.
- Batch independent read-only lookups or file edits into parallel calls where safe to reduce extra turns and repeated prompt overhead.
