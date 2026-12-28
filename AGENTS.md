# Codex 项目指南

先阅读项目规格、素材清单和 JSON 索引。正式技术栈为 Vite、Vue 3、严格 TypeScript、Pinia、CSS Grid、CSS/SCSS、GSAP、Howler.js、Vitest、Playwright、ESLint 和 Prettier。场景优先由独立状态机管理，按需要再引入 Vue Router。原图不得覆盖，派生图片输出到 public/assets。保留可复现加工脚本和资源映射。

## 首次工作必读
1. docs/PROJECT_SPEC.md — 总入口；docs/decision-log.md — 用户明确决策及冲突。
2. docs/teaching-design.md、docs/story-design.md、docs/game-design.md — 课堂及玩法；按任务阅读 docs/level-design/ 与 docs/ui-design/，所有界面统一遵守 docs/ui-design/README.md 中已验收的交互规范。
3. docs/character-design.md、docs/art-guidelines.md、docs/asset-manifest.md、docs/asset-index.json、docs/source-assets.md、docs/missing-assets.md — 原图、规范和待核验问题。
4. docs/teacher-mode.md、docs/technical-design.md、docs/development-roadmap.md、docs/acceptance-criteria.md。

## 当前任务边界
素材盘点与工程化已验收，七张缺失旧稿无需补齐。基础工程已验收。第二阶段功能和交互已验收。第三阶段的复合指令执行器和五关基础／进阶任务已通过初步验收。第四阶段 A 的封面、开场对白和星球任务地图已通过功能与交互验收。第四阶段 B 的共用奖励、飞船能源启动及集体庆典已通过功能和逻辑验收。第四阶段 C 的教师控制面板和本地会话保存已通过功能验收。教师面板点击打开，已取消长按、课堂计时、运行速度调节和背景音乐。第五阶段完成视觉现状采集。V1.1 工作区母稿已确认，五个编程关卡已通过人工验收，视觉与功能正式冻结。视觉问题集中记录，留待统一重构。后续正式页面复用现有组件，纯视觉细节在正式流程齐备后统一调整。不得重绘、覆盖或删除已确认美术资源，发现矛盾先记录。执行引擎须为独立纯 TypeScript，五关共享并由配置驱动。

## 长期约束
二年级，40分钟，触控大屏，全班共同完成。核心指令/顺序/调试，循环/判断灵活取舍。原版 A 小布，严格平面逻辑地图，五宝石/五槽/五关及庆典五枚正式成就勋章；不要复刻弃用 IP。先点击后拖拽，不设评分惩罚或个人榜，错误保留指令。教师面板同屏不是权限系统。真实规则和进度以执行引擎为准，不照搬示例图片错误。明确区分已确认、建议、未核验；用户最新指示优先。新增决策更新 decision-log，新增素材更新清单。不得声称读取了完整历史聊天或虚构档案。

工作区视觉以 design/ui-mockups/v2/level-workspace-master.png V1.1 为准，规范见 docs/ui-design/workspace-v11.md。森林仅使用独立图集的版本化瓦片，禁止裁切母稿或整图铺底。五关统一启用 workkit，第二关实装为最高视觉标准。教学专属控件与地图主题见 docs/stage-05.md。

五关编程区已冻结。保留森林稳定的方格、卡片与单击教师入口。四套新图集加工见 scripts/workspace_tiles.py，仅负责显示。程序按既有方式添加、删除、嵌套编辑及切换转向，保留已取消点选换序的决定。

星球任务地图 V2 已通过人工验收，视觉和功能正式冻结。最高参考 design/ui-mockups/v2/mission-map-master.png，规范见 docs/ui-design/03-mission-map.md。七项独立美术由 scripts/mission_map.py 加工，禁止裁切母稿。轻俯视仅用于导航，路线严格按 1→2→3→4→5→基地。

正式课程封面 V2 已通过人工视觉验收，视觉和功能正式冻结。母稿实际路径 design/ui-mockups/v2/course-cover-master.png，规范见 docs/ui-design/01-title-screen.md。使用独立透明 Logo、独立背景、原版 A 小布的封面专用高清挥手图和五槽飞船。素材由 scripts/course_cover.py 注册。练习入口保持原样。

开场剧情 V2 等待人工验收。四幕统一参考 design/ui-mockups/v2/story-master.png，规范见 docs/ui-design/02-story-dialogue.md。复用封面背景、五槽飞船及原版 A 动作图集，脚底锚点见 scripts/story.py。仅第二幕显示独立故障特效。四幕均显示右下角共用教师入口，移除底部数字进度，故事对白栏与任务地图等高并对齐。保留现有对白与手动推进。

关卡奖励弹窗 V2 等待人工验收。母稿实际路径 design/ui-mockups/v2/reward-v2.png，规范见 docs/ui-design/05-mission-complete.md。五关共享 RewardDialog 和 RewardFrame，在真实关卡上叠加遮罩，面板保持标准圆角矩形。动态读取奖励、回顾和实际宝石进度。奖励弹窗不显示跳过动画按钮，底部操作无需等待。正式课堂第五关「继续救援」沿用能源检查，能源齐备直接进入飞船启动环节。其他导航与练习模式保持原样。暂停后续页面重构。

救援飞船基地 V2 等待人工验收。设计稿实际位于 design/ui-mockups/v2/launch-v2.png，规范见 docs/ui-design/06-spaceship-launch.md。复用五槽配置、喷口锚点和共用导航、进度、对白、教师入口。一次点击按关卡顺序补齐宝石，落槽后记入进度，充满后手动启动，倒计时 5 至 1。刷新及退出不自动发射。保持教师授权规则、庆典和教师面板原样，暂停后续重构。

最终救援庆典 V2 等待人工验收。母稿实际位于 design/ui-mockups/v2/celebration-v2.png，规范见 docs/ui-design/07-final-victory.md。标题「救援成功！」，荣誉称号「星际小小程序员」。使用奖励弹窗同款五枚勋章，按真实进度显示，未获得的勋章仅灰显，不附加状态文字。点按切换知识回顾，不写入成绩。动画一次性播放后保持合影画面。直接返回封面保留进度，可再看任务地图，兼容旧 ended 存档。教师面板不变，暂停后续重构。

教师控制面板 V2 等待人工验收。设计稿实际位于 design/ui-mockups/v2/teacher-panel-v2.png，规范见 docs/ui-design/08-teacher-panel.md。居中弹窗复用任务地图正式插画，保留真实状态、场景直达、场景授权和应急操作。动画、角色语音、音效、全屏和关闭仅显示图标。角色语音和音效独立控制，默认开启，偏好跨课堂保留。不要恢复已移除的难度、重开本关、课堂暂停、背景音乐、手动跳关或标记协助控件。暂停全局 UI 重构。

教师面板的飞船基地和救援庆典分别进入装填页和胜利页。进入基地只查看当前进度，实收不足五颗时禁止装入和启动，提前进入庆典时确认跳过。发射成功后直接重演，不得覆盖成功记录。移除教学辅助区。应急操作左侧补齐宝石，将五关全部标记完成并补齐宝石和勋章，保留当前场景；右侧重置整堂课，均需确认。练习模式保持授权限制。
