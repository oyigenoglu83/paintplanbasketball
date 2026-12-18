---
name: skill-youth-kvkk-compliance
description: >-
  Enforces KVKK, GDPR-aligned privacy, and youth (ages 6–16) data-protection
  safeguards in PaintPlan Basketball. Use when editing auth/consent flows,
  athlete profiles, legal documents, analytics, sharing, or parent features.
---

# Youth Data Protection & KVKK Compliance

PaintPlan Basketball serves coaches, parents, and youth athletes aged **6–16**. Treat privacy and child safety as mandatory veto gates.

## 1. Explicit Legal Consents (Pre-Signup Gate)
- Keep all 3 mandatory consent checkboxes (`acc-consent-kvkk`, `acc-consent-terms`, `acc-consent-waiver`) unchecked by default and enforced before account creation, OAuth, or Magic Link sign-in.
- Record consent version and ISO timestamp (`legalConsents`) in `profiles.legal_consents` upon signup/OAuth redirect.
- Keep all 6 legal documents accessible in the Legal Center (`#modal-legal`): KVKK, Privacy Policy, Terms & Billing, Distance Sales, Copyright/DMCA, and Physical Activity Liability Waiver—in both TR and EN.

## 2. Youth Athlete Data Minimization
- Never create public profiles, public leaderboards, or direct social/messaging channels for minors.
- Keep athlete records (`athletes` in `localStorage` / `coach_workspace`) strictly scoped to the owning coach (`auth.uid() = user_id` RLS).
- Collect only necessary training fields (name/alias, team, age group, optional height/weight/measurements); avoid unnecessary sensitive data (TC ID numbers, home addresses, medical diagnoses, photos of minors without verified guardian consent).
- Anonymous ratings and issue reports (`drill_ratings`, `drill_reports`) must use random device-scoped IDs (`voter_hash` / `reporter_hash`) with zero PII.

## 3. Sharing, Export & Deletion
- Parent WhatsApp shares (`wa.me`) must remain explicit, coach-initiated actions using `encodeURIComponent` and `noopener,noreferrer`—never automated outbound messaging.
- Ensure coaches can export their own data (JSON backup / CSV monitoring) and request account deletion (`on delete cascade` across `profiles`, `coach_plans`, `coach_workspace`).
