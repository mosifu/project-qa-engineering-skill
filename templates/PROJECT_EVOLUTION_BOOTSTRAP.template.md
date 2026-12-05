# Project Evolution Bootstrap

复制到项目根目录并命名为 `.qa-evolution/README.md`；同时创建 `.qa-evolution/.gitignore`，内容仅一行 `*`，使记忆不进版本库。首次使用时由 Agent 根据仓库实际情况补齐，不得猜测。

## Project identity
- Project ID:（优先 `github.com/owner/repo`；无 remote 时用「目录名 + 短哈希」，禁止绝对路径）
- Repository/root:
- Tech stack:
- Owner/team (optional):

## Persistent project memory
- `.gitignore`（内容：`*`，使整个目录对 git 不可见）
- `project-context.md`
- `experience-ledger.md`
- `known-issues.md`
- `improvement-backlog.md`
- `resume-state.md`
- `reports/`

## Global Memory
- Status: DISABLED（默认）/ ENABLED
- Configured shared path:（仅 ENABLED 时填写，必须位于仓库之外）
- Access: READ / READ-WRITE / DISABLED
- Shared by which projects:

## Governance
- Active Skill version:
- Memory ignored & untracked verified: yes / no
- Candidate changes require authorization: yes
- Project-specific sensitive data excluded from global memory: yes
