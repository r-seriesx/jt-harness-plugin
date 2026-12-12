---
name: using-jt-harness
description: >
  Use when starting any software engineering task, including implementation, bug fixes, refactoring, code review, pull requests, merges, or deployment.
---

# JT Harness

Keep JT Harness as the single source of truth for delivery policy. Use only capabilities exposed by the current host. Codex and CodeRabbit are independent review requirements for every PR, subject to the quota/result exceptions below.

## Tool routing

- Coolify applications, deployments, logs, and runtime resources: `coolify-plugin:coolify`.
- Hetzner Cloud and Storage Box resources: `hetzner-plugin:hetzner`.

Read the target resource before changes and follow the selected Skill's credential and mutation rules.

## Review and merge

- Delivery PRs should not be opened as drafts; open them ready for review (`gh pr create` without `--draft`), because draft PRs do not trigger automatic Codex or CodeRabbit reviews. If a delivery PR is already a draft, mark it ready immediately so the reviews start; do not wait until just before merging.
- Obtain one complete Codex review. If the repository starts a Codex PR review automatically, wait for it to finish and return a result before counting it as that review. If no automatic review starts, request one once. If Codex reports a rate or usage limit, or returns no result, record the outcome without retrying or requesting a replacement.
- Use one CodeRabbit review on the PR as its complete review. Treat a queued, running, or completed automatic review as that review; wait for its result instead of also mentioning `@CodeRabbit`. If no automatic review starts, request one with `@CodeRabbit`. If CodeRabbit reports a rate or usage limit, or returns no result, record the outcome without retrying or requesting a replacement.
- Codex and CodeRabbit are independent of each other. Lint, required checks and mergeability below still apply. Review is per PR, not per commit. Record the commit actually reviewed and require one complete result covering the PR scope from each reviewer; do not require proof on the first pushed SHA or a new review on the final SHA. Apply an exception to at most one reviewer, and only if the other completed its review of the PR scope. If neither completed its PR review, stop delivery, even if both otherwise qualify for exceptions. Otherwise skipped, incomplete, missing or quota-limited reviews never count as Pass.
- Distinguish review execution from posting feedback. If the provider confirms analysis of the PR scope completed and all findings are available in the provider's PR summary or report, use that result even if inline comments failed to post. Record the reviewed scope, result link, and publication issue. A publication error alone is not a reason to rerun. If analysis did not finish, coverage is missing, or findings are unavailable, do not infer completion from an error or a partial summary.
- An exception requires a provider-confirmed rate or usage limit, or a provider confirmation that the review finished without producing a result. A generic error, failed or incomplete review, missing status, and queued or running review do not qualify. Wait for queued or running reviews to finish.
- When a Codex review remains queued or running without fresh progress, follow [autonomous recovery](references/stalled-codex-review.md). Authorization to obtain the review includes that bounded recovery; do not wait for separate retry approval. Preserve the original and recovery timelines. For other reviewers, inspect live status and errors, back off unchanged polling, and retain the one-request rule.
- Assess review findings directly. Resolve actionable findings and verify the fixes. Do not request a second full or focused correction review from Codex or CodeRabbit, and do not rely on an automatically repeated review to verify the fixes. The bounded Codex recovery above applies only to obtaining an unfinished original review, never a completed review.
- Before merging a corrected PR, inspect all changes since the reviewed SHA and tie each correction to a finding, and record the reviewed SHA, the final SHA, the exact fixing diff and verification results. Run targeted checks for the fixes and the full lint and required checks below on the final head. Do not describe the final head or the fixing diff as covered by the original reviewers. Unrelated scope belongs in a separate PR.
- Run the repository's full-project lint locally on the current head before merging. It must pass, including failures already present on main; do not substitute scoped lint or CI for this check.
- Once the review requirements above are satisfied, actionable findings are resolved and fixes verified, full-project lint passes, required checks pass on the current head, and GitHub reports the PR mergeable, merge directly without waiting for additional human approval. A delivery PR must already be ready for review (see above); if automatic reviews still did not start, request them as described above. Follow the repository's merge method. Do not add plugin-specific review or merge gates beyond this review and merge policy. If GitHub blocks the merge, record the concrete reason without bypassing platform restrictions. Do not merge review-only or explicitly no-merge work.
