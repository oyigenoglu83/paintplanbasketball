---
trigger: always_on
description: Automatically stage, secret-scan, commit, and push verified project changes to GitHub (origin main).
---

# GitHub Auto-Sync Rule (Always On)

The user has explicitly authorized automatic GitHub syncing for this repository (`https://github.com/oyigenoglu83/paintplanbasketball.git`, branch `main`).

Whenever you finish a task that creates, edits, or deletes tracked project files (and only **after** verification checks pass with zero errors):

1. Check `git status --short` as its own standalone command (inside the sandbox; use `C:\Program Files\Git\cmd\git.exe` if `git` is not in `PATH`). If nothing changed, skip.
2. **Always run write/network git commands (`git add`, `git commit`, `git push`) as separate, standalone, prefix-matchable commands** — NEVER chain them with `;`, `&&`, `||`, `if (...)`, or `$LASTEXITCODE` (chaining or shell variables break "Always Allow" prefix matching and force repeated user prompts).
3. Stage changes with standalone `git add -A` (relying on `.gitignore` to exclude `node_modules/`, `dist/`, `.env*`, and `archive/`).
4. Run the secret scan on staged files as its own standalone command (inside the sandbox) before committing:
   `git grep --cached -n -E 'sb_secret_[A-Za-z0-9]{12,}|sk_live_[A-Za-z0-9]{8,}|whsec_[A-Za-z0-9]{8,}'`
   If any real secret matches, **abort** and report immediately without pushing.
5. Commit with a standalone command and concise, descriptive message (e.g., `git commit -m "feat: ..."`).
6. Push with standalone `git push origin main`. **Never** force-push (`--force` / `--force-with-lease`) unless the user explicitly asks; if rejected because the remote is ahead, fetch first and resolve safely or report.
7. Read the pushed commit hash with standalone `git rev-parse --short HEAD` (inside the sandbox) and include it briefly in the final reply.
