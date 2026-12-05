# Project QA Engineering Skill

一个用于**项目级系统化测试与质量审计**的可复用 Agent Skill。

它把「跑几条测试命令、看代码有没有明显问题」升级为一条完整的测试生命周期闭环：

```
项目理解 → 测试范围 → 风险评估 → 测试设计 → 环境准备
        → 测试执行 → 证据收集 → 缺陷分析 → 回归验证 → 质量门禁 → 报告交付
```

## 解决的问题

让 AI 在测试任务中最常见的四类失真得到约束：

| 常见问题 | 本 Skill 的约束 |
|---|---|
| 未执行却声称「测试通过」 | 只有实际执行且符合预期才可标 PASS；未执行只能标 NOT RUN / BLOCKED |
| 用当前代码行为当作「正确行为」 | 预期来源优先是需求、验收标准、接口契约；从实现推断的预期必须标注「待确认」 |
| 通过率好看就下 PASS 结论 | 结论须结合关键功能覆盖、P0/P1 执行情况、严重缺陷、回归结果、证据完整性 |
| 一边测试一边改业务代码 | 默认 Audit Mode 只测不改；修改代码需用户显式授权并进入 Fix & Verify Mode |

## 适用场景

- 全面测试当前项目或整个系统
- 制定测试计划、测试策略、测试用例
- 检查功能覆盖、接口、集成、端到端流程
- 生成或更新 `TEST_SELF_CHECK.md` 测试报告
- 分析测试失败、登记缺陷、执行回归验证
- 对某次代码变更开展质量验证

不适用于普通功能开发、代码生成、与测试无关的代码解释或一般问答。

## 两种执行模式

**Audit Mode（默认）** — 只做调研、静态审查、测试设计与执行、缺陷记录、报告生成。不修改业务代码、不删除用户数据、不触碰生产环境。

**Fix & Verify Mode（需授权）** — 用户明确授权修复后才进入。要求：先说明改动文件与风险 → 保留修复前失败证据 → 最小修改 → 补齐回归测试 → 重跑原失败用例与关联用例 → 记录前后对比。

## 安装

### 方式一：克隆到 skills 目录（推荐）

```bash
# 用户级：所有项目可用
git clone https://github.com/mosifu/project-qa-engineering-skill.git \
  ~/.workbuddy/skills/project-qa-engineering
```

```powershell
# Windows 用户级
git clone https://github.com/mosifu/project-qa-engineering-skill.git `
  "$env:USERPROFILE\.workbuddy\skills\project-qa-engineering"
```

项目级则克隆到 `<项目根>/.workbuddy/skills/project-qa-engineering`，便于随仓库分发给团队。

### 方式二：手动下载

下载仓库 ZIP，解压后将整个目录放入 `~/.workbuddy/skills/`，确保 `SKILL.md` 位于该目录根部。

## 使用

安装后在对话中直接提出测试意图即可触发，例如：

```
全面测试一下当前项目，生成测试报告
帮我为这个模块设计测试用例，按风险排优先级
验证刚才的修复，并跑一下相关回归
```

Skill 会在被测项目根目录产出：

| 产物 | 作用 |
|---|---|
| `TEST_SELF_CHECK.md` | 本次测试主报告（16 节结构：摘要 / 功能清单 / RTM / 覆盖矩阵 / 用例 / 执行记录 / 缺陷 / 回归 / 指标 / 阻塞 / 遗留风险 / 结论） |
| `QA_PROJECT_CONTEXT.md` | 项目 QA 上下文，支持中断后恢复 |
| `test-artifacts/` | 用例、日志、证据、覆盖率产物 |

## 目录结构

```
.
├── SKILL.md                                  # 主文档：角色、边界、10 阶段工作流
├── references/
│   ├── lifecycle-and-gates.md                # 生命周期、Entry/Exit Criteria、结论判定
│   ├── test-design-playbook.md               # 按层次的测试设计检查清单
│   ├── execution-and-evidence.md             # 执行规范、状态定义、证据编号 EV-xxx
│   ├── defect-and-regression.md              # 失败分类、缺陷字段、严重程度、回归策略
│   └── project-modes-and-resume.md           # 执行模式、分批、中断恢复、多 Agent 协作
└── templates/
    ├── TEST_SELF_CHECK.template.md           # 测试报告模板
    ├── QA_PROJECT_CONTEXT.template.md        # QA 上下文模板
    └── TEST_CASES.template.md                # 测试用例集模板
```

## 设计原则

1. **以证据说话** —— 结论必须有可复现的执行证据支撑，不允许虚构日志、截图、覆盖率或根因。
2. **区分证据层级** —— 静态审查、测试设计、动态执行、通过结果四者严格分开，不互相冒充。
3. **风险驱动** —— 认证授权、资金交易、数据增删改、状态迁移、并发幂等等高价值区域优先。
4. **最小权限** —— 破坏性操作、真实业务服务调用、生产环境测试均需显式授权。
5. **不掩盖未完成** —— 阻塞项、未执行用例、遗留风险必须在报告中显式披露。

## 许可证

[MIT](LICENSE)
