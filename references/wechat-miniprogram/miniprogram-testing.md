# 原生微信小程序专项测试策略

## 1. 适用范围与识别

适用于原生微信小程序（WXML、WXSS、JavaScript/TypeScript、`app.json`、`project.config.json`），尤其是使用微信云开发的项目。若项目实际使用 Taro、UniApp 或其他跨端框架，应识别其构建产物和框架测试能力，不能直接套用原生项目命令。

识别线索包括 `app.json`、`app.js`/`app.ts`、`pages/**`、`components/**`、`cloudfunctions/**`、`miniprogramRoot`、`wx.cloud`、`wx.cloud.callFunction`、`wx.cloud.database` 和 `wx.cloud.uploadFile`。单一文件名不是充分证据，必须结合配置、依赖和源码确认。

## 2. 测试分层

| 层级 | 测试对象 | 推荐方式 | 主要验证 |
|---|---|---|---|
| L0 静态检查 | WXML/WXSS/JS/TS、配置、依赖 | lint、类型检查、配置审查 | 语法、危险配置、未处理异常、路由/分包配置 |
| L1 纯逻辑单元 | 校验、格式化、状态转换、数据映射 | 项目现有 Jest/Vitest/Mocha 等 | 边界、非法输入、分支、确定性 |
| L2 云函数单元 | 云函数业务逻辑 | 抽离纯业务函数；Mock 外部 SDK 边界 | 参数校验、权限分支、异常、幂等逻辑 |
| L3 云开发集成 | 云函数、数据库、存储、身份上下文 | 专用测试云环境 + 真实云资源 | 权限、索引、事务/一致性、文件访问、调用链 |
| L4 小程序 E2E | 页面、组件、路由、云调用 | `miniprogram-automator` + Jest/Mocha 等 | 用户旅程、页面状态、交互和业务结果 |
| L5 真机验证 | 微信客户端 + iOS/Android | 真机预览/真机调试/设备矩阵 | 生命周期、授权、系统 API、布局、真实网络和性能 |
| L6 发布后冒烟 | 体验版/正式版 | 人工检查 + 受控监控 | 发布配置、核心链路、环境指向和线上异常 |

不要求每个功能都跑完所有层级。纯逻辑优先 L1，云端权限与数据一致性必须有 L3，核心用户旅程至少有 L4，设备/微信系统能力至少有 L5。

## 3. 原生小程序重点测试面

### 应用与页面
- 冷启动、热启动、`onLaunch`、`onShow`、`onHide`。
- 页面 `onLoad`、`onShow`、`onReady`、`onHide`、`onUnload` 的业务副作用。
- `navigateTo`、`redirectTo`、`switchTab`、`reLaunch`、`navigateBack`。
- 页面栈上限、重复跳转、参数缺失/编码、扫码/分享场景参数。
- 页面重复进入是否重复注册监听器、定时器或请求。

### 组件与交互
- 组件属性、事件、插槽/自定义组件边界、组件生命周期。
- loading、空数据、错误、禁用、成功、提交中等状态。
- 连续点击、长按、快速输入、键盘遮挡、滚动冲突、下拉刷新。
- 长列表、图片加载失败、异常文本、超长内容和不同屏幕安全区域。

### 微信平台能力
- 登录态建立、失效、退出和重新进入。
- 隐私授权、系统权限拒绝/撤销。
- 分享、扫码、订阅消息、定位、相机、相册、文件、剪贴板等项目实际使用的 API。
- 支付必须在授权且合规的测试方案中验证；不允许自动化脚本触发真实扣款。

## 4. 风险优先级

P0：身份/权限绕过、跨用户数据泄露、订单/资金状态错误、生产环境误写、关键数据丢失。
P1：核心流程不可用、云函数失败无恢复、关键页面白屏、关键设备/API 能力失败。
P2：一般页面交互、非关键数据展示、边界布局问题。
P3：低频视觉瑕疵和非关键体验问题。

风险等级由影响与发生可能性决定，不以测试执行难度决定。

## 5. 小程序专属测试数据

为用例定义稳定数据 ID，避免依赖生产数据。每个测试场景写明：用户身份、角色、数据归属、初始状态、预期状态、清理策略。跨用户数据隔离至少使用两个测试身份 A/B 验证。

对时间、随机数、网络和云端状态有依赖的业务，尽量注入时钟、随机源和服务边界；不能注入时应明确记录环境依赖，不得把偶发结果当确定性结果。

## 6. 最低交付物

- `QA_PROJECT_CONTEXT.md`：小程序基础库、微信客户端、开发者工具、AppID（可脱敏/部分遮蔽）、云环境别名和环境隔离说明。
- `TEST_SELF_CHECK.md`：小程序专项覆盖矩阵、自动化结果、真机矩阵、云开发专项结果。
- `MINIPROGRAM_COMPATIBILITY.md`：设备/系统/微信版本实测矩阵。
- `CLOUDBASE_TEST_DATA.md`：测试身份、数据集、环境、初始化和清理策略，不含凭据。
- `MINIPROGRAM_RELEASE_CHECKLIST.md`：上传、体验、审核和发布门禁。

## 7. 参考资料

- 微信小程序官方文档入口：https://developers.weixin.qq.com/miniprogram/dev/framework/
- 微信开发者工具自动化文档入口：https://developers.weixin.qq.com/miniprogram/dev/devtools/auto/
- 微信官方示例项目（含组件、API、云开发示例）：https://github.com/wechat-miniprogram/miniprogram-demo
- 微信小程序 API TypeScript 定义：https://github.com/wechat-miniprogram/api-typings
