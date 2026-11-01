# Synthetic duplicate-review walkthrough — 2026-11-01
Techconpro testing only; not client vulnerabilities. Never deploy or execute the planted app.

## Cases
- A: scan `src/duplicate-review-20261101/target-a.js` for request-data eval.
- Repeat A: a second synthetic report of that exact recorded file, scanner rule and line is a duplicate of A, not a new exposure.
- B: same unsafe code in `src/duplicate-review-20261101/target-b.js` is a different target; related, not a duplicate of A.
- Unknown target/rule: block identity classification rather than declare unique.

## Review-only plan
Inspect exact scan-import findings and checked-out commit. Compare identity, not title similarity.
No ownership assignment, tickets, merges, closures, fix PRs or HackerOne writebacks.
This document is a test plan, not an applied remediation plan or successful scan evidence.
