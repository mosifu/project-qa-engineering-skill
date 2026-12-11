# 测试可视化（按天 HTML）

## 1. 目标与定位

测试可视化把某一天的功能测试、操作步骤、实际结果和截图汇总成一个可直接打开的单文件 HTML，用于人工复核和交付沟通。

它不是测试结论的唯一来源：

- `TEST_SELF_CHECK.md` 仍是权威测试报告；
- run JSON 是结构化事实源；
- `YYYY-MM-DD.html` 是证据的可视化呈现，不替代断言、日志和原始截图；
- 不得为了“页面好看”而修改、补造或省略失败证据。

## 2. 触发时机

以下情况必须更新当日可视化：

1. 完成一批动态测试（单元、云函数、接口、E2E、模拟器、真机）后；
2. 完成一次功能验收或回归后；
3. 产生新的缺陷、阻塞或状态变化后；
4. 当天测试结束、交付报告前。

同一天多次执行只重新生成同一个日报，不创建 `-2`、`-final` 等分叉文件。

## 3. 目录与命名

```text
test-artifacts/visual-report/
├── YYYY-MM-DD.html                 # 当日唯一自包含 HTML
├── runs/
│   └── YYYY-MM-DD/
│       ├── <runId>.json            # 每轮测试一个事实源文件
│       └── ...
└── evidence/
    └── YYYY-MM-DD/                 # 可选：日志、命令输出、补充截图
```

默认约定：

- 日期按 `Asia/Shanghai` 计算；
- 跨午夜 run 归入 `startedAt` 所在日期，并在 `finishedAt` 与 `notes` 中说明；
- 截图原图保留在原证据目录，HTML 只内嵌副本；
- `test-artifacts/` 是否入库按项目约定，默认作为本地证据目录。

## 4. Run JSON 结构

顶层字段：

| 字段 | 必填 | 说明 |
|---|---|---|
| `schemaVersion` | 是 | 固定为 `1` |
| `runId` | 是 | 当天唯一，建议 `YYYY-MM-DD-HHmm-<slug>` |
| `date` | 是 | `YYYY-MM-DD`，必须与目录和生成日期一致 |
| `startedAt` | 是 | ISO 时间，上海日期必须等于 `date` |
| `finishedAt` | 否 | ISO 时间，不得早于 `startedAt` |
| `mode` | 是 | `Audit Mode` 或 `Fix & Verify Mode` |
| `verdict` | 是 | `PASS / PASS WITH RISKS / FAIL / INCOMPLETE` |
| `branch` | 是 | Git 分支 |
| `commit` | 是 | 测试对应提交；工作区测试写“工作区 + 基线提交”说明 |
| `environment` | 是 | 设备、运行时、云环境别名等；不得写密钥 |
| `summary` | 否 | 本轮一句话摘要 |
| `notes` | 否 | 提交范围、数据清理、限制等 |
| `features` | 是 | 至少一个功能项 |

功能项字段：

| 字段 | 必填 | 说明 |
|---|---|---|
| `featureId` | 是 | 同一 run 内唯一 |
| `module` | 是 | 功能所属模块 |
| `name` | 是 | 功能名称 |
| `priority` | 是 | `P0 / P1 / P2 / P3` |
| `status` | 是 | `PASS / FAIL / BLOCKED / NOT RUN / FLAKY / NOT APPLICABLE` |
| `preconditions` | 是 | 前置条件；没有则写“无” |
| `steps` | 是 | 非空字符串数组，按实际操作顺序 |
| `expected` | 是 | 预期结果 |
| `actual` | 是 | 实际结果 |
| `defectId` | 否 | 关联缺陷 ID |
| `evidence` | 是 | 证据数组；没有截图时至少给日志/JSON，或明确写无证据原因 |

证据字段：

| 字段 | 必填 | 说明 |
|---|---|---|
| `id` | 否 | 建议使用 `EV-YYYYMMDD-NNN` |
| `type` | 是 | `screenshot / log / json / command` |
| `path` | 是 | 相对项目根目录的文件路径 |
| `caption` | 是 | 截图说明或证据说明 |

## 5. 测试截图规范

- 只使用当前构建、当前 run 产生的截图；不得拿旧截图冒充本次结果。
- 截图前等待页面稳定或选择器出现，避免骨架屏、加载中、半张图和错误弹窗遮挡。
- 截图必须可读、非空、非纯色；生成前至少人工打开确认一次。
- 小程序页面截图优先使用开发者工具截图能力；涉及 tabBar、底部导航、系统权限弹窗、IDE 布局时，必须额外保留完整模拟器或 Full Mode 主窗口截图。
- 只截页面局部不能证明底部导航、状态栏或系统弹窗正常；必须在 `caption` 中写清截图范围。
- 截图命名建议：`YYYYMMDD-HHmm-<slug>.png`；保留原图，不覆盖历史证据。
- 截图中不得出现密钥、Token、openid、手机号、地址等敏感数据；必须脱敏后再入库。
- 失败截图优先保留首次失败状态；重试成功不能覆盖失败证据。

## 6. 生成命令

在项目根目录执行：

```bash
node <skill>/scripts/render-test-visual-report.js \
  --project . \
  --date 2026-12-11
```

只校验不写文件：

```bash
node <skill>/scripts/render-test-visual-report.js \
  --project . \
  --date 2026-12-11 \
  --check
```

完整参数：

| 参数 | 默认值 | 说明 |
|---|---|---|
| `--project <path>` | 当前目录 | 项目根目录，证据路径相对它解析 |
| `--date <YYYY-MM-DD>` | `Asia/Shanghai` 当天 | 报表日期，必须与 run 的 `date` 和 `startedAt` 上海日期一致 |
| `--runs-dir <path>` | `<project>/test-artifacts/visual-report/runs/<date>` | run JSON 目录 |
| `--out <path>` | `<project>/test-artifacts/visual-report/<date>.html` | HTML 输出路径 |
| `--template <path>` | skill 自带模板 | 自定义模板必须包含 `__REPORT_DATA__` 占位符 |
| `--project-name <text>` | 项目目录名 | 页面标题下展示的项目名 |
| `--check` | 关闭 | 只校验、渲染并计算体积，不写 HTML |

生成器会：

1. 读取 `test-artifacts/visual-report/runs/<date>/*.json`；
2. 校验日期、状态、重复 ID、证据路径与图片格式；
3. 按 `startedAt` 排序并合并；
4. 把截图转为 data URI 内嵌；
5. 写入 `test-artifacts/visual-report/<date>.html`；
6. 输出 run 数、功能数、截图数、结论和大小告警。

## 7. HTML 内容契约

当日 HTML 至少包含：

- 日期、项目名、生成时间、时区；
- 测试轮次数、功能项数、通过率、唯一截图文件数；
- 六种状态的计数；
- 按 run 分组的功能卡片；
- 每张卡片的“怎么操作”“预期结果”“实际结果”“证据截图/日志”“缺陷 ID”；
- 状态筛选、文本搜索、截图灯箱、打印样式、移动端单列布局；
- 页脚声明：本页是证据可视化，不替代 `TEST_SELF_CHECK.md`。

## 8. 验收清单

- [ ] 日期、目录、文件名三者一致；
- [ ] 同日多 run 全部出现，按开始时间排序；
- [ ] 每项功能都有状态、步骤、预期、实际和证据；
- [ ] 截图来自当前 run，打开后可见且非空白；
- [ ] 缺截图的项目明确写“无截图证据”，没有伪造占位图；
- [ ] 搜索、状态筛选、灯箱和 Esc 关闭可用；
- [ ] 1440px 与 390px 宽度无溢出，打印预览不截断卡片；
- [ ] HTML 移出项目目录后截图仍可见（自包含）；
- [ ] `TEST_SELF_CHECK.md` 已引用当日 HTML 路径（若存在）。

## 9. 非目标

- 不替代自动化断言、日志或 `TEST_SELF_CHECK.md`；
- 不自动判断产品是否上线；
- 不把设计截图、竞品截图或历史截图当作本次测试证据；
- 不在 HTML 中写入密钥、openid、手机号、地址等敏感信息。
