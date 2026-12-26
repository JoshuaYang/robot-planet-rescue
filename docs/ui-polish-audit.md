# 《机器人星球救援计划》全局 UI/UX 收尾审计

> **后续验收修订（取代下文 02 及 06 的基地补能分支）**　教师直达基地不补能、不弹确认。收集不足五颗时装入和启动均不可用，主动补齐后才可装填。[0/5 实拍](../design/review/ui-polish-after/base-empty.png) · [5/5 实拍](../design/review/ui-polish-after/base-full.png)。提前直达庆典仍需确认。


**审计基线为本地 main 的 d7dd048。结论为 0 项 P0、3 项 P1、5 项 P2、2 项 P3。** 本轮未遇到阻断整堂课的故障。建议先校正暂停、临时补能和返航后三处引导，再处理触控与焦点细节。没有证据支持对八套页面整体换肤或重排。

本报告以最新人工初验和[决策记录](decision-log.md)为准。个别旧文档仍写“等待验收”，不据此重新打开已确认的设计。下文保留原审计意见及修改前证据，最新处理状态见下表。

## 批准后的处理状态

| 批次 | 编号 | 状态 |
|---|---|---|
| 一 | 01 操作提示、02 补能对白、03 返图引导 | 已修正，待人工验收 |
| 二 | 06 操作名称与颜色、07 取消焦点、08 勋章非可视描述 | 已修正，待人工验收 |
| 三 | 04 长程序滚动 | 已在森林试验并推广到第 3–5 关，待人工验收 |
| 暂缓 | 05 紧凑屏触控面积 | 等待实际教室大屏验证，未修改 |
| 保留 | 09 宝石进度组件、10 练习入口 | 保留原实现 |

[精修报告和前后对照](ui-polish-report.md)。本表更新处理进度，不改变原问题等级和基线。

## 证据和复查方法

1. 用本机 Chrome 和 Playwright 触控上下文运行项目。开发服务做定向复现，构建预览做全流程及离线回归。使用独立会话，未操作日常浏览器的教学存档。为避免覆盖历史实拍，测试在临时副本执行，只给飞船测试增加逐槽与逐秒截图。**40 项测试通过**，不代表下列体验问题已被覆盖。
2. 从正式封面依次完成故事、地图、五关、奖励、装填、发射和合影。另从练习入口逐关切换难度。从教师入口分别走临时授权、补齐宝石、重演和整课重置。对比[八张 V2 母稿](../design/ui-mockups/v2/)及[公共交互规范](ui-design/README.md)，不使用旧截图充当本次实测。
3. 以 1920×1080 为主，1280×720 测触控与反馈。2560×1440 抽查封面、剧情、地图和第一关。1366×768 抽查长程序。1024×576 检查紧凑舞台，1024×768 检查 4:3 容器内的 16:9 舞台。尺寸取浏览器 CSS 像素，四舍五入。没有把全部分辨率与状态做笛卡尔积。
4. 对照截图、控件边界、无障碍树和实际点击结果，再查组件定位原因。[本轮 112 张 PNG](../design/review/ui-polish-audit/)约 125 MB，单独保存，不进入 public。文中缩略链接均可打开原图。部分问题涉及时间顺序，需要按所列步骤复现。

分级沿用委托标准。P0 影响正常授课，P1 明显影响理解或操作，P2 是局部体验细节，P3 为可选维护改进。风险指**修改**可能带来的影响。

## 八套页面走查

| 步骤与参考 | 本轮运行证据 | 观察与应保留内容 |
|---|---|---|
| 1 [正式封面](ui-design/01-title-screen.md) | [初次](../design/review/ui-polish-audit/cover.png) · [续课](../design/review/ui-polish-audit/resume.png) · [大屏](../design/review/ui-polish-audit/2560/cover.png) | Logo、标题、挥手小布、五槽船和主按钮层次清楚。续课按钮未压住主按钮。练习入口有独立旧样式，按已确认范围保留。 |
| 2 [剧情](ui-design/02-story-dialogue.md) | [一](../design/review/ui-polish-audit/story-v2/act-1.png) · [二](../design/review/ui-polish-audit/story-v2/act-2.png) · [三](../design/review/ui-polish-audit/story-v2/act-3.png) · [四](../design/review/ui-polish-audit/story-v2/act-4.png) · [窄屏第二幕](../design/review/ui-polish-audit/checks/smallstory.png) | 四种姿态与头像完整。第二幕两行对白与上一句、继续并列，返回时故障层正确撤下。第一幕没有上一句，末幕进入地图。手动推进、进度居中和全程无齿轮均符合验收。 |
| 3 [任务地图](ui-design/03-mission-map.md) | [0](../design/review/ui-polish-audit/mission-map-v2/0.png) · [1](../design/review/ui-polish-audit/mission-map-v2/1.png) · [2](../design/review/ui-polish-audit/mission-map-v2/2.png) · [3](../design/review/ui-polish-audit/mission-map-v2/3.png) · [4](../design/review/ui-polish-audit/mission-map-v2/4.png) · [5](../design/review/ui-polish-audit/mission-map-v2/5.png) · [悬停](../design/review/ui-polish-audit/mission-map-v2/hover.png) | 五座岛与基地位置稳定，锁、文字和路线共同表示状态。长弧线符合 4→5→基地的顺序。回看对白见 03。 |
| 4 [编程工作区](ui-design/workspace-v11.md) | 下表十种地图 · [运行](../design/review/ui-polish-audit/03-running.png) · [受阻](../design/review/ui-polish-audit/04-blocked.png) | 五关均加载 48 个瓦片。实拍未见透视挤压或瓦片缺图。第一关即时反馈、其他关程序区及专属控件有教学目的，不强行统一。 |
| 5 [奖励](ui-design/05-mission-complete.md) | 下表五张正式课堂叠层 · [动画中](../design/review/ui-polish-audit/more/pop.png) | 宝石、标题描边、奖章、回顾和按钮位于同一框架。逐关所得与 1/5 至 5/5 对应。跳过入口随揭晓结束消失。独立预览没有真实关卡背景，不据此判定遮罩缺失。 |
| 6 [飞船](ui-design/06-spaceship-launch.md) | 见下方状态链 | 喷口、槽位、装入顺序及倒计时位置稳定。顶栏代表获得量，右侧代表装入量，允许两者不同。临时补能见 02。 |
| 7 [庆典](ui-design/07-final-victory.md) | [合影](../design/review/ui-polish-audit/celebration-v2/class-photo.png) · [回顾](../design/review/ui-polish-audit/celebration-v2/review.png) · [灰显](../design/review/ui-polish-audit/more/gray.png) · [选择灰章](../design/review/ui-polish-audit/checks/grayselect.png) | 标题、荣誉称号与五章单行清楚。入场后两次截图间隔 400ms 一致，切换回顾不挤动布局。未获得只灰显、仍能点按，不恢复附加文字。 |
| 8 [教师面板](ui-design/08-teacher-panel.md) | [未完成](../design/review/ui-polish-audit/map.png) · [已跳过](../design/review/ui-polish-audit/skipped.png) · [已完成](../design/review/ui-polish-audit/extra/full.png) · [练习禁用](../design/review/ui-polish-audit/extra/disabled.png) | 分区斜边、五个单行关名、蓝色按钮和红色重置符合最新决定。复用正式地图插画。七种入口实测同款齿轮，单击可开，已取消的教学辅助和独立授权按钮不恢复。 |

### 五关基础、进阶和奖励逐项核对

| 关卡 | 基础 / 进阶 / 课堂奖励 | 地图和操作观察 |
|---|---|---|
| 指令训练基地 | [基础](../design/review/ui-polish-audit/frozen/1-basic.png) · [进阶](../design/review/ui-polish-audit/frozen/1-advanced.png) · [指令](../design/review/ui-polish-audit/reward-v2/1-training.png) | 浅蓝地面与进阶箱体分离，朝向、步数与即时移动相符。[越界](../design/review/ui-polish-audit/checks/edge.png)时位置不再前进。 |
| 迷宫森林 | [基础](../design/review/ui-polish-audit/frozen/2-basic.png) · [进阶](../design/review/ui-polish-audit/frozen/2-advanced.png) · [顺序](../design/review/ui-polish-audit/reward-v2/2-forest.png) | 草地、树墙与石块轮廓可区分。保留此关的格线、按钮、程序卡和对白标尺。暂停后的反馈见 01。 |
| 能量矿洞 | [基础](../design/review/ui-polish-audit/frozen/3-basic.png) · [进阶](../design/review/ui-polish-audit/frozen/3-advanced.png) · [循环](../design/review/ui-polish-audit/reward-v2/3-mine.png) | 两种布局都有三块可采矿石。矿石与终点同属暖色，靠形状和底格辨认，未观察到素材互盖。重复控制和长列表见 04。 |
| 智能关卡 | [基础](../design/review/ui-polish-audit/frozen/4-basic.png) · [进阶](../design/review/ui-polish-audit/frozen/4-advanced.png) · [判断](../design/review/ui-polish-audit/reward-v2/4-checkpoint.png) | 关闭门有红叉，切换绿灯后门洞打开，分支计数和指令同步。灯色不独自承担状态识别。 |
| 程序维修站 | [基础](../design/review/ui-polish-audit/frozen/5-basic.png) · [进阶](../design/review/ui-polish-audit/frozen/5-advanced.png) · [调试](../design/review/ui-polish-audit/reward-v2/5-workshop.png) | 故障标识与实体障碍物有区别。[预置程序试错](../design/review/ui-polish-audit/extra/repair.png)后保留程序和当前行，便于讨论。 |

### 飞船、确认与异常反馈

- [能源不足](../design/review/ui-polish-audit/more/shortage.png) → [可装填](../design/review/ui-polish-audit/launch-v2/waiting.png) → [1](../design/review/ui-polish-audit/launch-v2/slot-0.png) · [2](../design/review/ui-polish-audit/launch-v2/slot-1.png) · [3](../design/review/ui-polish-audit/launch-v2/slot-2.png) · [4](../design/review/ui-polish-audit/launch-v2/slot-3.png) · [5](../design/review/ui-polish-audit/launch-v2/slot-4.png) → [充满待启动](../design/review/ui-polish-audit/launch-v2/charged.png)。逐槽图在计数变化后截取，飞行中的下一颗可能已经出现。另核对[中途返回](../design/review/ui-polish-audit/more/partial.png)、[重演](../design/review/ui-polish-audit/checks/replay.png)、[打开面板冻结](../design/review/ui-polish-audit/checks/pauseflight.png)。刷新不自动发射。
- 手动启动后核对 [5](../design/review/ui-polish-audit/launch-v2/counter-5.png) · [4](../design/review/ui-polish-audit/launch-v2/counter-4.png) · [3](../design/review/ui-polish-audit/launch-v2/counter-3.png) · [2](../design/review/ui-polish-audit/launch-v2/counter-2.png) · [1](../design/review/ui-polish-audit/launch-v2/counter-1.png) · [升空](../design/review/ui-polish-audit/launch-v2/liftoff.png)及跳过到庆典。跳过按钮初始短暂禁用用于防连点，未列为失效。奖励按样式时序约 1.25 秒揭晓完毕，飞船测试实际等待每次计数变化。截图不用于推断帧率。
- 确认框覆盖[补能去基地](../design/review/ui-polish-audit/extra/confirm0.png)、[提前庆典](../design/review/ui-polish-audit/extra/confirm1.png)、[能源已足但跳过发射](../design/review/ui-polish-audit/extra/confirm4.png)、[补齐宝石](../design/review/ui-polish-audit/extra/confirm2.png)、[整课重置](../design/review/ui-polish-audit/extra/confirm3.png)。取消优先聚焦。另测损坏存档回退、离线刷新、[模拟全屏请求拒绝](../design/review/ui-polish-audit/more/fullscreen-error.png)。后者只模拟浏览器拒绝，不代表实机权限状态。
- 实际触控复现[空程序](../design/review/ui-polish-audit/more/emptytouch.png)、[次数下限](../design/review/ui-polish-audit/more/min.png)、[执行中误触](../design/review/ui-polish-audit/more/busy.png)、[无矿可挖](../design/review/ui-polish-audit/more/afterore.png)、[未挖矿阻路](../design/review/ui-polish-audit/more/oreblock.png)、[红灯关门](../design/review/ui-polish-audit/extra/gate.png)、[撞障碍](../design/review/ui-polish-audit/checks/wall.png)、[未到终点](../design/review/ui-polish-audit/extra/incomplete.png)。另查[悬停](../design/review/ui-polish-audit/extra/hover.png)、[按下](../design/review/ui-polish-audit/extra/active.png)、[选中](../design/review/ui-polish-audit/celebration-v2/review.png)和[禁用](../design/review/ui-polish-audit/extra/disabled.png)。没有为触发内部错误而篡改执行器。

## 问题清单

### P1 · 优先校正课堂引导

**01　编程关卡｜暂停后仍提示正在执行，且重置后果不明确**

- [暂停](../design/review/ui-polish-audit/more/pause.png)后主按钮为「继续」。此时点灰色「向左转」，[对白仍说“程序还在执行。先暂停单步，或重置后再修改。”](../design/review/ui-polish-audit/checks/pausedtap.png) 页面没有名为「暂停单步」的按钮。按提示重置后，[四条指令变为空列表](../design/review/ui-polish-audit/checks/resetrobot.png)。这与撞墙后保留程序是两条不同路径。
- 建议按执行中、已暂停分别提示。已暂停可用“已暂停。点单步检查，或点继续运行。”如引导重置，先说明会恢复初始程序。保留重置语义。
- 涉及 `src/components/GameWorkspace.vue` 的 blockedClick、resetStudent 和 `workspace/RunControls.vue`。**中风险**，共享提示影响第 2–5 关，维修站应恢复预设错误程序，不能统一写成清空。

**02　飞船基地｜教师临时补能后，收集数和对白相互矛盾**

- 空课堂直接选基地并确认。[实拍](../design/review/ui-polish-audit/more/assist.png)右上角为 0/5，五个槽位写着「教师补能」，底部却说“五颗宝石都找齐啦”。[正常收齐](../design/review/ui-polish-audit/launch-v2/waiting.png)时同一句才准确。
- 建议仅在能源可用且实收不足时改为“飞船能源已备好，来装入宝石吧！”保留右上角计数、授权规则和「补齐宝石」独立效果。
- 涉及 `src/components/ShipLaunch.vue` 的 message，核对 `src/domain/flight.ts` 的 availableEnergy。**低风险**，只改对白分支。回归 0、部分、5 颗实收及重演，避免误改地图和奖励。

**03　任务地图｜发射后返回地图，口令仍引导去基地**

- 庆典点「再看任务地图」。[临时补能](../design/review/ui-polish-audit/more/landed.png)和[全收齐](../design/review/ui-polish-audit/more/filled.png)时中央按钮都写「查看成果」，底部仍提示进入基地。点击实际回到庆典。教师面板同名基地又确实可以重演，课堂容易走错入口。
- 建议成功态先于能源齐备态生成对白，例如“救援成功啦！点查看成果，再看一次庆典。”不改变路线和点击目标。
- 涉及 `src/components/MissionMap.vue` 的 message、hangar 和 `src/stores/session.ts` 的 openFlight。**低风险但页面冻结**，需逐页批准。复测旧存档、正常通关、教师直达与重演。

### P2 · 局部体验

| 编号与页面 | 实测表现 | 建议与涉及文件 | 风险和影响 |
|---|---|---|---|
| 04 长程序列表 | 第四关绿灯连续加十条指令，[1280](../design/review/ui-polish-audit/checks/long1280.png)、[1366](../design/review/ui-polish-audit/checks/long1366.png)、[1920](../design/review/ui-polish-audit/checks/long1920.png) 均露出第 7–10 行。首个可见删除按钮顶部相对滚动框约为 −3、−3、−6px。第 7 行上缘被切，文字仍可读。森林[受阻列表](../design/review/ui-polish-audit/checks/wall.png)也有半行。 | 优先检查列表末端留白、滚动吸附与整行步距，末尾排不下时保护当前行和删除按钮。[单步](../design/review/ui-polish-audit/stage5/4-long-step.png)跟随已正常。查 `src/styles/forest.css`、`stage5.css`、`src/components/GameWorkspace.vue`。 | 中。影响 2–5 关。不要压缩全部卡片，须回归循环和判断栏、滚动及底部运行区。 |
| 05 紧凑屏触控 | [1024×576 教师面板](../design/review/ui-polish-audit/checks/smallpanel.png)全屏、关闭约 45×39，场景按钮高 45，外部齿轮约 49×49。[同宽 4:3](../design/review/ui-polish-audit/extra/narrow-panel.png)仍如此。[基地返回](../design/review/ui-polish-audit/checks/smalllaunch.png)高 42。720p 教师头部已达 56×49。 | 将 44px 作为建议复核线，先扩紧凑屏头部可点击区并留间隔。查 `src/styles/teacher.css`、`launch.css`。 | 中。限低分辨率，避免全局 min-height 挤出舞台或造成相邻热区重叠。 |
| 06 确认框 | [补齐](../design/review/ui-polish-audit/extra/confirm2.png)、[重置](../design/review/ui-polish-audit/extra/confirm3.png)和[跳过发射](../design/review/ui-polish-audit/extra/confirm4.png)的肯定按钮都为红色「确认」。决定后果只能回读整句话。 | 保持同一弹窗，按钮按操作写“补齐宝石”“进入庆典”“重置整堂课”等。红色优先用于清空。查 `src/components/TeacherPanel.vue` 的 ask 和 `src/styles/teacher.css`。 | 中。影响五种确认及按名称定位的测试，保留默认取消、确认后才写入。 |
| 07 教师面板键盘返回 | 聚焦重置，Enter 打开时焦点在取消。Esc 关闭后 activeElement 为 BODY，再按一次 Tab 仍为 BODY，[可见面板没有焦点框](../design/review/ui-polish-audit/extra/cancel-tab.png)。未证实会困住键盘。 | 在 TeacherPanel.vue 记录发起按钮，取消或 Esc 后等待 inert 解除，再恢复焦点。 | 低。仅限确认层返回，不能抢走场景跳转后的焦点。 |
| 08 庆典奖章 | [五枚灰章](../design/review/ui-polish-audit/more/gray.png)和[彩色合影](../design/review/ui-polish-audit/celebration-v2/class-photo.png)的无障碍树均只读出指令、顺序、循环、判断、调试。aria-pressed 表达选择，未表达获得与否。[灰章仍可回顾](../design/review/ui-polish-audit/checks/grayselect.png)。 | 在 `src/components/RescueCelebration.vue` 给按钮加非可视状态描述，保留原名称、灰显和点击，不恢复额外标签。 | 低。避免重复播报回顾内容，验证读屏输出，不能把灰章禁用。 |

### P3 · 可选维护项

| 编号与页面 | 证据与建议 | 文件、风险与波及 |
|---|---|---|
| 09 进度组件 | [地图](../design/review/ui-polish-audit/mission-map-v2/3.png)和[奖励](../design/review/ui-polish-audit/reward-v2/3-mine.png)都按相同顺序呈现宝石。两个同名组件各自维护顺序或缺失样式。当前显示正确。只考虑复用顺序常量和测试。 | `src/components/GemProgress.vue` 使用 energyGems，`src/components/workspace/GemProgress.vue` 自列 gemOrder。共享数据低风险，合并 DOM 高风险，会影响奖励、地图、关卡和基地。 |
| 10 练习入口 | [练习封面](../design/review/ui-polish-audit/extra/practice.png)仍为左暗右亮旧版布局，[正式封面](../design/review/ui-polish-audit/cover.png)为 V2。两者入口层级差异明显，历史决定明确保留练习版。 | `src/App.vue`、`src/styles/theme.css`、`course-cover.css`。建议只在验收清单区分两条路径，不动视觉。强行复用可能影响练习选关与离线回退。 |

## 视觉基准与边界

- **字体与材质。** 正式封面为独立 Logo，奖励和庆典为大号描边标题，面板分区用白字蓝底。720p 森林工具箱约 24.7px，运行约 22.8px，单步约 19.7px，对白约 20.2px。文字层级可区分，未观察到关键字缺失。保留金色主行动、绿色运行、蓝色导航及各自内高光。不要为消除不同圆角而覆盖整站按钮。
- **图标、头像与对齐。** 1280、1920、2560 的按钮检查包含 SVG 垂直居中。720p 齿轮约 61×61，矿洞加减约 44×44，维修站删除约 49×44。抽查未见小布头顶、脚底或对白头像意外裁掉。剧情、工作区和基地对白内容及站位不同，不宜仅因间距不同共用固定高度。
- **尚未核验。** 单台本机 Chrome 加触控模拟，未做教室后排阅读、真实多点触控、投影色偏、其他浏览器或系统读屏实测。全屏拒绝是模拟。已覆盖现有五类确认，未穷举执行器内部非法指令、步数超限、每一种障碍组合或每帧动画。截图不能证明动态流畅度或完整无障碍合规。仅在紧凑屏发现的风险未外推为大屏故障。

## 分批优化计划（原审计建议，实际批次以上表为准）

| 批次 | 范围 | 建议顺序和验收条件 |
|---|---|---|
| A 课堂提示 | 01 工作区共享反馈，02 基地独立，03 地图独立 | 三项分别确认。先复现暂停误触、0/5 授权、成功后回图，再核对按钮与口令一致。不得修改执行器、真实收集数、重置或场景路由。 |
| B 教师交互 | 06、07 只在确认组件内处理，05 按屏宽分场景 | 覆盖五类确认的点击、Esc、取消、焦点与存档。低分辨率逐页测量，优先做实机验证。 |
| C 局部精修 | 04 关卡列表、08 庆典独立 | 冻结关卡先提局部对照样例，再决定是否推广。十种地图和长程序逐行复测。庆典只验辅助描述，保持合影视觉。 |
| D 可选维护 | 09、10 | 全局只考虑宝石顺序、尺寸与图标回归断言及文档口径。无实际偏差可不改。保持正式与练习入口、各类对话框的视觉差异。 |

每批用同一状态、同一视口重拍前后对照，确认未波及其他已验收页后再进入下一批。审计阶段未改动业务实现。
