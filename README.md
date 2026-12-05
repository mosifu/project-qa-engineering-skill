# Project QA Engineering Skill

一个用于**项目级系统化测试与质量审计**的可复用 Agent Skill。

通用项目 QA 流程 + 原生微信小程序 / 微信云开发专项测试。

> 当前版本 **v1.2.0** ｜ [变更记录](CHANGELOG.md)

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

## 适用范围

- **通用软件项目**：需求追踪、风险驱动测试、测试执行、缺陷、回归和质量报告。
- **原生微信小程序**：WXML/WXSS/JS/TS、页面生命周期、路由、微信 API、设备兼容性。
- **微信云开发**：云函数、云数据库、云存储、身份上下文、权限规则和数据一致性。
- **自动化与真机结合**：逻辑单测、云端集成、开发者工具模拟器 E2E、iOS/Android 真机验证。

适用于：全面测试整个项目、制定测试计划与用例、检查功能与接口覆盖、生成 `TEST_SELF_CHECK.md`、分析失败与登记缺陷、执行回归、验证某次变更。
不适用于普通功能开发、代码生成、与测试无关的代码解释或一般问答。

## 两种执行模式

**Audit Mode（默认）** — 只做调研、静态审查、测试设计与执行、缺陷记录、报告生成。不修改业务代码、不删除用户数据、不触碰生产环境。

**Fix & Verify Mode（需授权）** — 用户明确授权修复后才进入。要求：先说明改动文件与风险 → 保留修复前失败证据 → 最小修改 → 补齐回归测试 → 重跑原失败用例与关联用例 → 记录前后对比。

## 自主分阶段推进（v1.2.0 起默认启用）

识别到测试意图后，Skill 自行编排并推进全流程，**不需要用户逐轮说「继续」**：

```
项目调研 → 范围与风险 → 测试设计 → 环境准备 → 单元/云端测试
        → 模拟器自动化 → 真机测试 → 缺陷与回归 → 质量评估 → 交付
```

规则要点：

- 每个阶段结束检查下一阶段 Entry Criteria，满足即自动继续，并更新阶段产物与进度。
- 仅部分用例受阻时，标记 BLOCKED 后继续执行其他独立用例；工具/设备缺失记录能力缺口，不得用替代测试冒充原测试。
- **授权门禁**照旧生效，且不因自动推进而放宽：生产云环境写入、环境 ID 不明、破坏性数据操作、真实支付/消息、代码修改、正式部署与发布，均暂停受影响操作，其余独立工作继续。
- 运行或会话限制导致中断时保存 Resume State；恢复前先核对 Commit 与环境是否变化。
- 需要逐阶段确认时，用户明确要求「每阶段确认」即可切换为逐阶段等待。

## 微信小程序 / 云开发专项

识别为原生微信小程序后，自动路由到 `references/wechat-miniprogram/`，按六层测试模型组织工作：

| 层级 | 测试对象 | 推荐方式 |
|---|---|---|
| L0 静态检查 | WXML/WXSS/JS/TS、配置、依赖 | lint、类型检查、配置审查 |
| L1 纯逻辑单元 | 校验、格式化、状态转换、数据映射 | 现有 Jest/Vitest/Mocha |
| L2 云函数单元 | 云函数业务逻辑 | 抽离纯函数，Mock 外部 SDK 边界 |
| L3 云开发集成 | 云函数、数据库、存储、身份上下文 | 专用测试云环境 + 真实云资源 |
| L4 小程序 E2E | 页面、组件、路由、云调用 | `miniprogram-automator` + Jest/Mocha |
| L5 真机验证 | 微信客户端 + iOS/Android | 真机预览/调试 + 设备矩阵 |
| L6 发布后冒烟 | 体验版/正式版 | 人工检查 + 受控监控 |

执行顺序由阶段 A–E 固定编排：**A** 调研与测试设计 → **B** 单元 / 云函数 / 云开发集成 → **C** 开发者工具模拟器自动化 → **D** iOS/Android 真机 → **E** 缺陷、回归与结论。无可用真机时生成按优先级排序的执行清单并标记 BLOCKED，不静默跳过。

配套强制门禁：

- 动态测试前必须记录云环境 ID、AppID、构建配置与测试账号类别，并配置**允许测试的云环境 allowlist**；命中生产环境或无法确认时，停止一切写操作（fail-closed）。
- 不得把 `wx.cloud.init` 默认环境或开发者工具当前选中环境当作安全证明。
- 不得用管理员 SDK 的查询结果冒充客户端数据库权限规则通过的证据。
- 客户端提交的 openid、用户 ID、角色、价格、业务状态一律视为不可信输入。
- `miniprogram-automator` 只算模拟器 E2E，**不得称为真机测试**；`miniprogram-ci` 上传成功不代表功能通过。
- 真实支付、真实消息、生产数据写入、生产云函数部署与正式发布均需显式授权，默认禁止。

## 重要限制

- 模拟器自动化不等于真机测试。
- 上传成功不等于功能测试通过。
- 管理员权限查询成功不等于客户端数据库权限正确。
- 未执行的用例不得标记 PASS；无法执行标记 BLOCKED。
- 不得将密钥、令牌、openid、手机号或真实用户数据写入报告。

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

安装后在对话中直接提出测试意图即可触发。Skill 默认自主推进到流程结束，只在授权门禁处暂停并向你说明所需授权，例如：

```
全面测试一下当前项目，生成测试报告
帮我为这个模块设计测试用例，按风险排优先级
验证刚才的修复，并跑一下相关回归
```

小程序项目建议这样开场（首次使用走 Audit Mode）：

> 使用 project-qa-engineering 对当前项目执行 Audit Mode。项目是原生微信小程序，后端使用微信云开发。请先识别项目结构、云环境、测试能力和风险，不要修改业务代码，不要连接或写入生产环境。制定自动化与真机结合的测试计划，并生成 QA_PROJECT_CONTEXT.md、TEST_SELF_CHECK.md 和专项模板。

Skill 会在被测项目根目录产出：

| 产物 | 作用 |
|---|---|
| `TEST_SELF_CHECK.md` | 本次测试主报告（通用 16 节 + 小程序/云开发专项章节） |
| `QA_PROJECT_CONTEXT.md` | 项目 QA 上下文，支持中断后恢复 |
| `test-artifacts/` | 用例、日志、证据、覆盖率产物 |
| `MINIPROGRAM_COMPATIBILITY.md` | 设备 / 系统 / 微信版本 / 基础库实测矩阵 |
| `CLOUDBASE_TEST_DATA.md` | 测试身份、数据集、环境、初始化与清理策略（不含凭据） |
| `MINIPROGRAM_RELEASE_CHECKLIST.md` | 上传、体验、审核、发布门禁 |

## 目录结构

```
.
├── SKILL.md                                  # 主入口：角色、边界、12 节工作流与专项路由
├── CHANGELOG.md                              # 版本变更记录
├── references/
│   ├── autonomous-phase-orchestration.md     # 强制自主推进协议：阶段顺序、自动继续、门禁、Resume State
│   ├── lifecycle-and-gates.md                # 生命周期、Entry/Exit Criteria、结论判定
│   ├── test-design-playbook.md               # 按层次的测试设计检查清单
│   ├── execution-and-evidence.md             # 执行规范、状态定义、证据编号 EV-xxx
│   ├── defect-and-regression.md              # 失败分类、缺陷字段、严重程度、回归策略
│   ├── project-modes-and-resume.md           # 执行模式、分批、中断恢复、多 Agent 协作
│   └── wechat-miniprogram/
│       ├── miniprogram-testing.md            # 分层模型、重点测试面、风险优先级、交付物
│       ├── automation-and-device-testing.md  # 开发者工具 E2E、CI、真机与设备矩阵
│       ├── lifecycle-navigation-compatibility.md # 生命周期、路由、分包、缓存、兼容性
│       ├── network-privacy-release.md        # 网络、隐私授权、审核与发布门禁
│       └── cloudbase-testing.md              # 云函数、数据库权限、存储、身份、一致性
└── templates/
    ├── TEST_SELF_CHECK.template.md           # 测试报告模板（含 §17/§18 专项）
    ├── QA_PROJECT_CONTEXT.template.md        # QA 上下文模板（含 §10/§11 专项）
    ├── TEST_CASES.template.md                # 测试用例集模板
    └── wechat-miniprogram/
        ├── MINIPROGRAM_COMPATIBILITY.template.md    # 兼容性矩阵
        ├── CLOUDBASE_TEST_DATA.template.md          # 云开发测试数据台账
        └── MINIPROGRAM_RELEASE_CHECKLIST.template.md # 发布检查清单
```

## 设计原则

1. **以证据说话** —— 结论必须有可复现的执行证据支撑，不允许虚构日志、截图、覆盖率或根因。
2. **区分证据层级** —— 静态审查、测试设计、动态执行、通过结果四者严格分开，不互相冒充。
3. **风险驱动** —— 认证授权、资金交易、数据增删改、状态迁移、并发幂等等高价值区域优先。
4. **最小权限** —— 破坏性操作、真实业务服务调用、生产环境测试均需显式授权。
5. **不掩盖未完成** —— 阻塞项、未执行用例、遗留风险必须在报告中显式披露。

## 许可证

[MIT](LICENSE)
