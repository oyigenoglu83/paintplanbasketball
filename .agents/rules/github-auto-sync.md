---
trigger: always_on
description: Automatically stage, secret-scan, commit, and push verified project changes to GitHub (origin main).
---

# GitHub Auto-Sync Rule (Always On)

The user has explicitly authorized automatic GitHub syncing for this repository (`https://github.com/oyigenoglu83/paintplanbasketball.git`, branch `main`).

Whenever you finish a task that creates, edits, or deletes tracked project files (and only **after** verification checks pass with zero errors):

1. Check `git status --short` (use `C:\Program Files\Git\cmd\git.exe` if `git` is not in `PATH`). If nothing changed, skip.
2. Stage changes with `git add -A` (relying on `.gitignore` to exclude `node_modules/`, `dist/`, `.env*`, and `archive/`).
3. Run a secret scan on staged files before committing:
   `git grep --cached -n -E 'sb_secret_[A-Za-z0-9]{12,}|sk_live_[A-Za-z0-9]{8,}|whsec_[A-Za-z0-9]{8,}'`
   If any real secret matches, **abort** and report immediately without pushing.
4. Commit with a concise, descriptive message (e.g., `feat: ...`, `fix: ...`, `chore: ...`).
5. Push to `origin main` (`git push origin main`). **Never** force-push (`--force` / `--force-with-lease`) unless the user explicitly asks; if rejected because the remote is ahead, fetch first and resolve safely or report.
6. Include the pushed commit hash briefly in the final reply.
