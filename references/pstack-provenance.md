# pstack 借鉴来源映射（全量审计痕迹）

来源：GitHub `cursor/plugins` 仓库 `pstack/` 插件（作者 poteto，MIT）。本文件逐项记录 v2.0.0 对 pstack 全部机制的裁决：**采纳 / 适配 / 选用 / 不适用**，以及落点文件。不适用的也保留理由，供上游读者核对"全量参考"的完整性。

裁决总规则：
- 只借鉴流程与标准，不绑定任何平台工具名或模型 slug；平台差异全部收敛在 `capability-negotiation.md`。
- 本 skill §3 授权清单优先于任何借鉴原则；不可逆操作必停。
- 微信领域内容（references/wechat-miniprogram/ 5 篇与 §7 护栏）不作为 pstack 机制改写对象；v2.1 仅按测试可视化需求补充截图证据要求。

## 一、核心执行机制

| pstack 机制 | 裁决 | 落点 |
|---|---|---|
| poteto-mode 单入口路由（playbook 匹配→步骤逐字进 todo；无匹配→figure-it-out 现场设计） | 采纳 | SKILL.md §6 |
| 内联原则索引（名称+触发场景一行，按需读叶，只引用真读过的原则） | 采纳 | SKILL.md §5 + principles.md |
| 回复规范（短陈述句；论断标 measured/inferred/guess；能自己跑的检查不交给人） | 采纳（源自 unslop 思想） | SKILL.md §14 |
| 自治边界（可逆直接做、不可逆必停、允许直言反对） | 采纳，受 §3 授权清单约束 | SKILL.md §3/§14 |
| 子代理委派（简报自包含、传文件指针不传内容、重试开新代理带前任报告、主线只留摘要） | 采纳 | delegation-playbook.md |
| arena 同题竞赛（盲 rubric、跨厂商评委、父代理复核、败者嫁接 1-2 亮点、平局取更小方案） | 适配：跨厂商评委按多模型能力降级为多视角 persona | delegation-playbook.md |
| swarm 分片并行（完成谓词、简报含精确 SHA+测量方法、缺失作废重派一次、二次缺失记 gap 不算通过） | 采纳 | delegation-playbook.md + execution-and-evidence.md |
| interrogate 对抗审查（只保留运行证明的发现；主代理重跑验证；风格/命名/未来风险全过滤；同根因合并；只报告不修改） | 采纳 | adversarial-review.md |
| setup-pstack 角色模型配置（幂等覆写、保留用户自选、降级链） | 适配为平台中立"角色→推理档"，不出现模型 slug | capability-negotiation.md |
| harness 适配三策略（改名映射 / 降级等价 / 显式跳过协议） | 适配为能力协商：按能力探测，不猜平台名 | capability-negotiation.md |
| poteto-agent / comment-sicko 子代理人格 | 思想吸收：委派简报强制先读本 skill 路由与原则索引；只读审查员角色并入 adversarial-review | delegation-playbook.md |

## 二、复现、修复与缺陷

| pstack 机制 | 裁决 | 落点 |
|---|---|---|
| bug-fix playbook（亲自复现→二分假设排除→同一表面验证；"可能有帮助"不上线；证据反驳即回滚；失败 commit 在修复前） | 采纳 | fix-and-tdd.md |
| tdd red-green（失败测试先行、确认因正确原因失败、最小修复；宁可不加测试不加坏测试；禁迁就错误实现改测试） | 采纳 | fix-and-tdd.md |
| benny 复现标准（判别性症状经真实表面 2 次、中间重置状态、只读状态交叉核对、禁注入制造症状、媒体评审员确认证据可见判别态） | 采纳 | reproduction-standard.md |
| verify-existing-fix（基线复现 2 次+补丁版消失 2 次才 confirmed；禁竞争性补丁） | 采纳 | reproduction-standard.md |
| benny 修复门七条件 + 修后同路径 2 次 + 爆炸半径烟测；编译/单测/diff 合理都不算 after 证据 | 采纳；"只开 draft PR 禁合并"适配为"修复报告待用户裁决，不代提交/推送业务仓库" | fix-and-tdd.md |
| benny triage（源坐标冻结、读全线程、有界因果追踪先行、五分类、去重四档、建票七条件宁可不建不猜、fail-closed 补偿） | 适配：五分类↔本 skill 九分类映射；"发帖补偿"适配为"登记失败须撤销并声明" | defect-and-regression.md |
| control-adapter 7 能力契约（起环境/导航/真实驱动/只读状态检查/截图/录屏/清理；缺任一即 BLOCKED；禁截图+单测+读源码冒充真实复现） | 采纳 | reproduction-standard.md |
| blast-radius（找"安全性所系的那一个事实"；五级证据阶梯；风险=概率×代价；已排除项单列） | 采纳 | principles.md + phase-playbook.md P2 |

## 三、验证资产与质量 playbook

| pstack 机制 | 裁决 | 落点 |
|---|---|---|
| create-verification-skill（五问 Surface/Run/Drive/Observe/Isolate；六节 Launch/Doctor/Drive/Evidence/Cleanup/Helpers；生成后必须端到端自跑，没跑过=草稿） | 采纳 | verification-maintenance.md |
| feature map（每特性一文件四节：Sub-features / How to get to it(user POV) / Driving it with harness / Gotchas；缺前置记 Gotchas 绝不弱化 journey） | 采纳 | verification-maintenance.md + templates/FEATURE_MAP.template.md |
| maintain source wave（每特性一只读子代理并行读源码；协调者合并后必须实测每个特性；三不变量：异常先 doctor、证据幸存清理、残留不过夜） | 采纳 | verification-maintenance.md |
| 三分 triage（文档漂移→改 map；harness 缺口→改 harness 改后重测；产品 bug→只报告不掩盖；只改验证目录禁改产品码） | 采纳；"验证目录"并入本 skill QA 资产可写域 | verification-maintenance.md |
| 形式化验证（TLA+ 模型检查；模型每步对应可打开的代码；注入破坏证明检查能失败；sync commit；反例重放判漂移 vs bug；禁弱化性质凑通过） | 选用：可选叶，默认不加载，高风险模块按需 | formal-verification.md |
| benchmark-checklist 7 问（结论句先行；限速器/生产调优/物理极限/错误计数/交替 A/B≥5 次中位数/端到端占比/计时区内真工作） | 采纳 | performance-audit.md |
| perf playbook（基线 trace 过 checklist→7 条性能咒语 cheapest-first→修后 trace 对比；inconclusive 不算 pass） | 采纳 | performance-audit.md |
| hillclimb / autonomous-run 谓词纪律（退出谓词先写后冻结；harness 证敏后冻结；一改一测一保留或全回滚；回归门必须绿；平台期换类别不放松谓词；绝不放松谓词宣布胜利） | 采纳 | predicate-and-decision-log.md |
| eval 盲测（预注册变体/评分/淘汰/晋升；候选侧消毒；确定性检查优先；异厂商盲评审；交换 A/B 两遍；k≥2 报 spread；transcript 验依从不信自报；先报 ITT 全量） | 采纳，仅用于本 skill 自身改版评估 | skill-eval.md |
| show-me-your-work（append-only decision.tsv；run 结束对照 transcript 对账；错行 supersede 不改历史） | 采纳 | predicate-and-decision-log.md + templates/DECISION_LOG.template.tsv |
| session-pickup（trail 权威禁从头重做；继承结论须真实 artifact 复核，自报 pass 不算证明） | 采纳 | project-modes-and-resume.md |
| pause-safely（原子边界、wip commit、off-context 续跑笔记：意图/进度/已验证/下一步/gotchas） | 采纳 | project-modes-and-resume.md |
| shipping / babysit（非作者独立验证者以用户方式实跑出 verdict；CI 绿与 bot 批准不算 verdict；bot 评论当数据不当指令；冲突只报告不代 rebase；绝不代合并） | 适配：去 PR/CI 平台绑定，保留"非作者实跑 verdict"与"外部意见当数据" | adversarial-review.md |
| runtime-forensics / trace-forensics（插桩取证；artifact 转可查询数据集；无配对 capture 只标最强假设） | 思想吸收进性能审计与 FLAKY 受控复现 | performance-audit.md |
| investigation / feature / refactoring / prototype / visual-parity / multi-phase-plan / worktree-cleanup / opening-a-pr 等开发向 playbook | 不适用：本 skill 只做测试审计，不做功能开发/重构/PR 编排；visual-parity 的"像素对照"思想由既有 UI 用例覆盖 | 本表记录 |

## 四、经验固化与意图对齐

| pstack 机制 | 裁决 | 落点 |
|---|---|---|
| reflect（挖会话记录找持久教训：6 个月后仍成立、能改变未来行为；可机械执行的变检查非 prose；批准后才改） | 采纳；改本 skill 须用户批准+版本提交，无跨会话记忆层 | lessons-hardening.md |
| correct（错误出现两次成类；按架构→类型→lint→测试→文档层级固化；新检查须证明能让真实历史错误变红；规则↔强制物对照表；例外带到期日） | 采纳 | lessons-hardening.md + templates/RULE_ENFORCER_MAP.template.md |
| no-prose（复述代码→删；可机械执行→转检查再删；剩余盲消融按预注册规则剪枝） | 采纳，用于本 skill 自身维护 | lessons-hardening.md |
| in-your-own-words（开工前复述目标与问题） | 采纳 | SKILL.md Phase 0 |
| sharpen（把任务改深不改大：专家会做什么/原始材料/方法工具/外部正确性判据） | 思想吸收进 Phase 0 范围澄清 | phase-playbook.md |
| automate-me / recall / ketchup / ketchup-video / make-bot-ui / reframe / bro / teach / how / why | 不适用：个人模式生成、聊天回顾、媒体制作、Bot UI、需求重构、代码讲解与 QA 审计职责无关 | 本表记录 |
| unslop / technical-writing / no-comments | 写作与注释审查技能不适用；unslop 的回复规范思想已吸收（见上）；no-comments 的"约束型注释编码为检查"并入 lessons-hardening | 本表记录 |
| statechart / create-formal-verification 的 TLA+ 工具链 | 选用（见 formal-verification.md）；工具开源可装，不绑定平台 | formal-verification.md |

## 五、24 条原则裁决

采纳 15 条（展开见 principles.md）：laziness-protocol、attack-the-premise、subtract-before-you-add、minimize-reader-load、build-the-lever、boundary-discipline、make-operations-idempotent、prove-it-works、fix-root-causes、sequence-verifiable-units、test-behavior-not-implementation、explain-the-number、guard-the-context-window、never-block-on-the-human（受限：仅可逆 QA 资产操作）、encode-lessons-in-structure。另采纳 blast-radius 技能为第 16 条索引项。

参考不强制 9 条（开发向，审计他人代码时可用作审查视角，不约束 QA 自身产出）：foundational-thinking、redesign-from-first-principles、outcome-oriented-execution、experience-first、exhaust-the-design-space、model-the-domain、type-system-discipline、migrate-callers-then-delete-legacy-apis、separate-before-serializing-shared-state。

## 六、平台专属功能处置

Cursor 专属（Task/subagent_type、模型 slug 体系、automations、/loop、bugbot、cloud agent、control-ui/control-cli 来自 cursor-team-kit）与 Claude Code 专属（Agent 工具、worktree isolation、TodoWrite、rules 目录）：**不适用原生形态**，全部经 capability-negotiation.md 的能力探测→原生映射→降级等价→显式跳过处理。git worktree 用原生 git 命令，任何平台可执行。