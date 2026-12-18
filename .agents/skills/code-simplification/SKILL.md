---
name: code-simplification
description: >-
  Guides writing and editing clean, readable, minimal-complexity code without
  changing behavior. Use this skill when adding features, editing existing logic,
  or refactoring functions in this project.
---

# Code Simplification Principles

Apply these principles whenever adding a feature or modifying existing code. Always keep changes scoped to the task and preserve exact runtime behavior.

## 1. Preserve Behavior First
- Do not change inputs, outputs, side effects, DOM structure, `localStorage` keys, or edge-case behavior unless the task explicitly asks for it.
- Keep diffs focused on the code being touched—avoid sweeping unrelated rewrites in large files like `index.html`.

## 2. Flatten Nested Structures
- Prefer early returns (`if (!item) return;`) and guard clauses over deeply nested `if / else` blocks.
- Break out of or `continue` loops early instead of wrapping the entire loop body in conditionals.
- Replace long nested ternary chains with small `if` returns or clear lookup objects/maps (e.g., `const labels = { coach: '...', solo: '...' }`).

## 3. Extract Repeated Logic into Small, Single-Responsibility Helpers
- When the same logic appears more than once (e.g., age matching, date-key formatting, legal consent checks, or rendering a status badge), extract a short, descriptively named helper function that does **one** job clearly.
- Keep helper signatures small and obvious; avoid passing huge bundles of boolean flags.

## 4. Avoid Unnecessary Abstractions
- Do not invent factories, wrapper layers, generic frameworks, or indirection for one-off logic.
- Inline trivial single-use wrappers unless extracting them meaningfully improves readability.
- Reuse existing project helpers (such as `t()`, `escHTML()`, `getItemById()`, `persistState()`, `showToast()`, `launchSoloLiveItems()`) instead of introducing parallel abstractions.

## 5. Optimize for First-Glance Readability
- Use clear, intention-revealing names for variables and functions (no cryptic abbreviations).
- Favor straightforward, idiomatic code over clever one-liners.
- Keep each function short enough to understand quickly without scrolling across multiple screens.
- Add brief comments only to explain *why* (non-obvious invariants, CSS specificity traps, security guards)—not *what* obvious code already says.
