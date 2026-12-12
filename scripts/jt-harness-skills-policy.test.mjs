import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";

const repositoryRoot = new URL("../", import.meta.url);
const skillsDir = new URL("skills/", repositoryRoot);
const skill = readFileSync(new URL("using-jt-harness/SKILL.md", skillsDir), "utf8");
const frontmatter = skill.match(/^---\n([\s\S]*?)\n---/);
const retiredSkillIds = [
  "engineering-delivery",
  "delivery-preflight",
  "acceptance-readback",
  "external-review-gate",
  "merge-gate",
  "using-jt-workflow",
];
const removedSections = [
  "## Engineering method",
  "## Development workflow",
  "## Worktrees",
  "## Linear",
  "## Review size and coverage",
  "### Content audit",
  "### Media acceptance",
];
assert.ok(frontmatter, "SKILL.md 必須以 YAML frontmatter 開頭");

test("JT Harness 只暴露一个自动触发的规则 Skill", () => {
  const skillDirectories = readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  assert.deepEqual(skillDirectories, ["using-jt-harness"]);
  assert.match(frontmatter[1], /^name: using-jt-harness$/m);
  assert.match(frontmatter[1], /Use when starting any software engineering task/);
  assert.doesNotMatch(frontmatter[1], /disable-model-invocation:\s*true/);
});

test("JT Harness retains independent reviews and host capability limits", () => {
  for (const rule of [
    "Codex and CodeRabbit are independent review requirements for every PR, subject to the quota/result exceptions below",
    "Use only capabilities exposed by the current host",
  ]) {
    assert.ok(skill.includes(rule), `SKILL.md 缺少「${rule}」`);
  }

  const readme = readFileSync(new URL("README.md", repositoryRoot), "utf8");
  assert.ok(readme.includes("Codex 與 CodeRabbit 是每個 PR 各自獨立的審查條件"));
  const chineseSite = readFileSync(new URL("site/index.html", repositoryRoot), "utf8");
  assert.ok(chineseSite.includes("確認觸及 rate／usage limit，或確認審查已結束但未產生結果"));
  assert.ok(chineseSite.includes("如果兩者都未完成 PR 審查，停止交付"));
  assert.ok(chineseSite.includes("合併前必須解決 Codex 與 CodeRabbit 的可採取行動 findings 並驗證修正。"));
  const englishSite = readFileSync(new URL("site/en/index.html", repositoryRoot), "utf8");
  assert.ok(englishSite.includes("confirms a rate/usage limit or confirms that a review finished without a result"));
  assert.ok(englishSite.includes("If neither reviewer completes a PR review, stop delivery."));
  assert.ok(englishSite.includes("Resolve actionable Codex and CodeRabbit findings and verify fixes before merging."));
});

test("已退役的 Skill 名称不残留在入口或 marketplace metadata", () => {
  for (const path of [
    "AGENTS.md",
    "CLAUDE.md",
    "README.md",
    "plugin.json",
    ".codex-plugin/plugin.json",
    ".agents/plugins/marketplace.json",
    "scripts/validate-plugin-manifests.mjs",
  ]) {
    const file = new URL(path, repositoryRoot);
    if (!existsSync(file)) continue;
    const source = readFileSync(file, "utf8");
    for (const skillId of retiredSkillIds) {
      assert.ok(!source.includes(skillId), `${path} 仍引用已退役 Skill ${skillId}`);
    }
  }
});

test("JT Harness 规定平台插件路由", () => {
  for (const rule of [
    "coolify-plugin:coolify",
    "hetzner-plugin:hetzner",
  ]) {
    assert.ok(skill.includes(rule), `SKILL.md 缺少「${rule}」`);
  }
  assert.match(skill, /## Tool routing/);
});

test("JT Harness 规定一次审查、CodeRabbit 退路和自动合并条件", () => {
  for (const rule of [
    "Obtain one complete Codex review",
    "Assess review findings directly",
    "one complete Codex review",
    "wait for it to finish and return a result",
    "one CodeRabbit review",
    "wait for its result",
    "If CodeRabbit reports a rate or usage limit",
    "If Codex reports a rate or usage limit, or returns no result, record the outcome without retrying or requesting a replacement",
    "If CodeRabbit reports a rate or usage limit, or returns no result, record the outcome without retrying or requesting a replacement",
    "Codex and CodeRabbit are independent of each other",
    "Lint, required checks and mergeability below still apply",
    "Wait for queued or running reviews to finish",
    "Do not request a second full or focused correction review",
    "required checks pass on the current head",
    "full-project lint locally",
    "including failures already present on main",
    "without waiting for additional human approval",
    "Do not add plugin-specific review or merge gates",
    "beyond this review and merge policy",
    "reports the PR mergeable",
  ]) {
    assert.ok(skill.includes(rule), `SKILL.md 缺少「${rule}」`);
  }
  assert.ok(!/CodeRabbit CLI/.test(skill), "SKILL.md 不應保留已廢除的 CodeRabbit CLI 退路");
  assert.match(skill, /## Review and merge/);
});

test("one initial review per provider; finding fixes use verification, not a new review", () => {
  assert.match(skill, /Do not request a second full or focused correction review/);
  assert.match(skill, /record the reviewed SHA, the final SHA, the exact fixing diff and verification results/);
  assert.match(skill, /Unrelated scope belongs in a separate PR/);
  assert.doesNotMatch(skill, /obtain one focused verification|provider's scoped follow-up/);
  const recovery = readFileSync(new URL("skills/using-jt-harness/references/stalled-codex-review.md", repositoryRoot), "utf8");
  assert.match(recovery, /Never recover or repeat a completed review/);
  assert.match(recovery, /Use one shared canonical recovery record/);
  assert.match(recovery, /When the PR has a linked Linear issue and the environment exposes Linear tools, use that Linear issue/);
  assert.match(
    recovery,
    /When the PR has no linked Linear issue or Linear tools are unavailable, use a GitHub PR discussion comment on that PR instead/,
  );
  assert.match(recovery, /Establish a single writer or an atomic shared claim before reserving the attempt/);
  const english = readFileSync(new URL("site/en/index.html", repositoryRoot), "utf8");
  const chinese = readFileSync(new URL("site/index.html", repositoryRoot), "utf8");
  assert.match(english, /Do not request a second full or focused review after fixing findings/);
  assert.match(chinese, /修正 findings 後，不再請求完整或差異審查/);
});

test("a completed PR review can use the provider's summary when inline publication fails", () => {
  assert.match(skill, /Review is per PR, not per commit/);
  assert.match(skill, /all findings are available in the provider's PR summary or report/);
  assert.match(skill, /A publication error alone is not a reason to rerun/);
  assert.match(skill, /If analysis did not finish, coverage is missing, or findings are unavailable/);
});

test("removed sections and size-gate artifacts stay gone", () => {
  for (const heading of removedSections) {
    assert.ok(!skill.includes(heading), `SKILL.md 仍含已刪區塊「${heading}」`);
  }
  assert.ok(
    !existsSync(new URL("scripts/review-size-gate.mjs", repositoryRoot)),
    "scripts/review-size-gate.mjs 應已刪除",
  );
  assert.ok(
    !existsSync(new URL(".github/workflows/review-size.yml", repositoryRoot)),
    ".github/workflows/review-size.yml 應已刪除",
  );
});
