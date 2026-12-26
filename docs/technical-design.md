# 技术架构

正式采用 Vite、Vue 3、严格 TypeScript、Pinia、CSS Grid、CSS/SCSS、GSAP、Howler.js、Vitest、Playwright、ESLint 与 Prettier。当前使用原生 CSS，场景由独立状态机管理。Vue Router 在需要独立 URL 和浏览器历史时再引入。应用为无后端、数据库和登录系统的纯前端 SPA。

| 模块 | 本阶段职责 |
|---|---|
| `src/domain/model.ts` | 纯 TypeScript 合同，包括指令树、位置、朝向、地图、关卡、运行状态、奖励、进度和教师设置 |
| `src/scenes/machine.ts` | 纯函数驱动封面、选关和工作区的转换 |
| `src/stores/session.ts` | Pinia 保存当前场景、课堂进度和教师设置，组织场景事件 |
| `src/resources/catalog.ts` | 读取既有 JSON 索引，按部署路径生成已登记的 URL，对封面和工作区关键图片预解码 |
| `src/services/` | 独立封装 GSAP 进场、Howler 音频及生产离线注册。界面尊重系统的减少动态效果设置 |
| `src/App.vue`、`src/styles/` | 1920×1080、16:9 舞台，CSS Grid 适配屏幕，使用既有小布和星球背景。共用工作区包含三栏、任务对白、触控按钮和键盘操作 |
| `tests/unit`、`tests/e2e` | Vitest 验证场景和资源合同，Playwright 在生产构建中验证触控操作与离线刷新 |
| `vite.config.ts`、`scripts/offline-worker.js` | 产出按内容版本化的 Service Worker，预缓存应用、索引中的美术和验收页 |

## 核心类型与后续边界

`Instruction` 是判别联合，支持基础动作、重复和条件分支。`GridMap` 以从零开始的 x、y 表达二维正交网格，格子使用登记过的瓦片 ID 和明确的通行属性。`LevelDefinition` 声明起点朝向、目标、可用指令、难度、初始程序和奖励。`LevelRunState` 保留程序与指令路径，供单步和错误定位。`GameProgress` 自带版本，区分完成、教师辅助与跳过。教师操作与设置使用独立类型。

基础执行器已落在 `src/engine/executor.ts`，五关以 `src/levels/catalog.ts` 的数据配置驱动。工作区由 `GameWorkspace`、`GameBoard` 和 `RewardDialog` 组成。 `useExecution` 管理计时和根据事件显示的动画，执行器独立处理所有移动、朝向、通行与终点判断。会话奖励由纯函数去重。教师控制面板通过工作区接口单步或演示，演示成果不发学生奖励。版本 2 存档按部署目录保存场景、程序、能源和教师配置；刷新时清空运行中的异步任务。复合指令使用按需执行帧，路径用于内部高亮，保护上限由关卡配置；地图中信号灯和门共用执行器的信号状态。新增关卡与操作见[第三阶段交付记录](stage-03.md)。

## 部署和离线

发布 Vite 生成的 `dist/`。生产部署使用 HTTPS，开发设备可用 localhost。离线依赖首次成功安装 Service Worker 和浏览器保留缓存。缓存以部署目录和构建内容区分，更新后清理该目录的旧版本。离线前首次打开应用完成缓存。系统字体和现有本地美术不依赖远程 CDN。教室完全无网时，可预先复制构建并通过本地静态服务器访问。

## 交互音效

`src/services/audio.ts` 通过 Howler 预载本地音效合集，用户触控、点击或按键后才允许播放。资源未就绪时跳过当前声音。相同音效 85 毫秒内去重，再次触发会停止尚未结束的同名片段。普通按键音让位于具体操作声。切换场景、打开教师面板、隐藏标签页和静音时停止播放。

移动和采矿读取执行器事件，奖励跟随弹窗，解锁以首次获得新关卡访问资格为准。装填随实际槽位数量变更播放，音高逐颗上升。倒计时和升空跟随原有时间线，跳过动画不补放。详见[资源记录](asset-manifest.md#课堂交互音效)和[离线回归](../tests/e2e/effects.spec.ts)。
