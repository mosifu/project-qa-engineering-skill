# Global Memory（初始结构示例）

本目录存放跨项目共享、脱敏且经过证据分级的通用知识的**结构示例**。

> 重要：本目录位于 Skill 仓库内，**不是**运行期的默认共享位置。公开仓库不得作为 Global Memory 的读写目录；运行期经验一律写到仓库之外（见 `references/agent-evolution/memory-locations.md`）。Global Memory 默认关闭，只有用户显式配置 `QA_MEMORY_GLOBAL_DIR` 或平台标准数据目录后才启用。

## 文件
- `lessons-learned.md`：通用教训
- `successful-patterns.md`：有效实践
- `known-failures.md`：常见失败模式
- `engineering-principles.md`：稳定工程原则
- `memory-index.md`：条目索引、状态与最近验证时间

新增经验必须带来源、适用范围、证据强度、状态、限制和失效条件。不要写入项目秘密、个人数据或未经许可的专有细节。
