# JT Harness Plugin

JurisLM 的 Codex／Cursor Plugin，包含唯一的軟體工程交付 Skill：[`using-jt-harness`](skills/using-jt-harness/SKILL.md)。

官方網站：[JT Harness Plugin](https://r-seriesx.github.io/jt-harness-plugin/)

## 安裝

Codex 與 CodeRabbit 是每個 PR 各自獨立的審查條件，僅適用 Skill 明列的額度／無結果例外。

### Codex

```bash
codex plugin marketplace add https://github.com/r-seriesx/jt-harness-plugin --ref main
codex plugin add jt-harness-plugin@jurislm-jt-harness
```

若先前以改名前的外掛 id 安裝，須依上方指令重新安裝；僅重新載入不足以完成遷移。重裝後開啟新的 Codex session，讓 Skill 重新載入。

### Cursor

在 Cursor 的 Customize → Plugins 選擇 From GitHub Repository，輸入 `https://github.com/r-seriesx/jt-harness-plugin`，然後安裝 `jt-harness-plugin`。若先前以改名前的外掛 id 安裝，須先移除舊外掛再依此重裝；僅重新載入不足以完成遷移。重裝後重新載入 Cursor，並確認 `using-jt-harness` Skill 已出現。

## 範圍

本 Plugin 提供單一交付政策 Skill，不提供 MCP server、slash commands、OAuth 或 hosted endpoint。版本透過 GitHub Release 發布，不發布 npm package。

## License

本 Plugin 採用 [MIT License](LICENSE)。
