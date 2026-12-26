# 第五阶段 · 五关统一视觉交付

**五关统一 UI 已通过初步验收，地图微调后视觉冻结。**

[冻结版地图对照](../design/review/frozen-maps.png)（左基础、右进阶） · [十张 Chrome 全屏截图](../design/review/frozen/)。构建后运行 `MAP_CAPTURE=1 npm run test:e2e -- map-freeze.spec.ts` 可复拍。第一、二关基础全图和进阶地图与上版逐像素一致，进阶全图差异仅位于左下角小布头像区域。第三关两题各保留三簇亮晶石，第四关设备只分布在深色禁行底板，第五关故障红叉与工业设备分开显示。

## 初验版本记录

基准为本轮开始时的第二关运行版。正式课程用根路径，触控逐关验收可用 [本地 5173 选关](http://127.0.0.1:5173/?practice=1)。截图采用隔离练习入口，进度由每次会话实际操作产生。

[五关对照图](../design/review/stage5-comparison.png) · [24 张原始实拍](../design/review/stage5-screenshots.zip) · [图集与加工包](../design/review/stage5-art.zip) · [素材逐项表](../design/review/stage5-assets.csv)

对照图按第一到第五关从左向右，上半区基础、下半区进阶，每排全景下方为地图局部。图中局部仅供观察。另存的 PNG 均来自 Chrome 1920×1080 真实页面。开工前先采第二关基础默认图，改造后在相同视口、练习入口、同一浏览器复拍，两个文件逐字节一致。其余状态按浏览器操作复核，未做所有帧的逐像素断言。

## 逐关核对

| 关卡 | 基础 / 进阶 | 视觉与课堂操作 |
| --- | --- | --- |
| 1 指令训练基地 | [基础](../design/review/stage5/1-basic.png) · [进阶](../design/review/stage5/1-advanced.png) | 科技蓝。浅冰蓝实验室路面与实心箱墙，起点绿底、终点金框。右栏目标、朝向和累计步数按即时输入更新。 |
| 2 迷宫森林 | [基础](../design/review/stage5/2-basic.png) · [进阶](../design/review/stage5/2-advanced.png) | 沿用森林原版图集与规则。进阶 15 条[编辑末尾](../design/review/stage5/2-long-edit.png)及[运行跟随](../design/review/stage5/2-long-run.png)。 |
| 3 能量矿洞 | [基础](../design/review/stage5/3-basic.png) · [进阶](../design/review/stage5/3-advanced.png) | 金色矿道和深色岩层。亮晶簇、角落宝石与已采地面分层。重复头部固定，内部指令和当前次数同时显示。[第 2 轮](../design/review/stage5/3-loop.png) · [长循环编辑](../design/review/stage5/3-long-edit.png) · [末条单步](../design/review/stage5/3-long-step.png) |
| 4 智能关卡 | [基础](../design/review/stage5/4-basic.png) · [进阶](../design/review/stage5/4-advanced.png) | 控制中心使用紫色边框、明路和低对比设备区。禁行横杠、通行箭头、门叉和开口、停行文字、选中勾同时表达条件。标题标出当前灯色，摘要展示两个分支的长度，点灯切换查看和编辑。[红灯执行](../design/review/stage5/4-red.png) · [红灯结束](../design/review/stage5/4-wait.png) · [绿灯准备](../design/review/stage5/4-green-ready.png) · [通行](../design/review/stage5/4-green.png) · [长分支](../design/review/stage5/4-long-edit.png) · [执行末条](../design/review/stage5/4-long-step.png) |
| 5 程序维修站 | [基础](../design/review/stage5/5-basic.png) · [进阶](../design/review/stage5/5-advanced.png) | 橙色通路、灰蓝设备带。橙色提示碰撞发生的步骤，转向卡显示「切换」，保留运行失败前的程序。设备从红叉故障切换到绿色对勾。[错误反馈](../design/review/stage5/5-error.png) · [修正后](../design/review/stage5/5-edited.png) · [设备恢复](../design/review/stage5/5-repaired.png) |

## 实施范围与校正

共用 [组件及交互规范](ui-design/workspace-v11.md)。已有导航、标题、工具箱、程序列表、控制、对白和教师入口复用同一工作区。保留既有追加、删除和题目特有的编辑能力，延续取消第二关点击交换的验收决定。未修改关卡数据、执行器、奖励、存档及外围场景组件。课程时长规划继续有效，教师点击打开，不引入计时、调速或背景音乐。

在运行页接入前检查独立图集和瓦片拼接。按训练、矿洞、智能、维修顺序逐关实拍。实测修正了循环次数栏随程序滚出、分支动作文字丢失与转向按钮挤压删除区。进阶题允许列表滚动，程序区与控制区分开。采集全部 24 张时检查 1920×1080 分辨率。森林长程序的行内元素存在数像素的横向尺寸差，保留原验收画面，本轮核对可见文字及执行跟随。

## 素材与验证

[四关拼接预览、图集和提示词](../design/workspace/v5/README.md)。独立图集经 [加工脚本](../scripts/workspace_tiles.py) 派生为 16 张地面、16 张道具和 2 张信号状态图。34 张文件合计 666,011 字节，已逐项核对宽高、文件哈希和归档路径。两个训练设备变体留作备选。课堂地图上仅视觉映射读取坐标，控制器按原逻辑处理可走性、信号、采矿与修复。背景使用现有分主题资源。

- 严格类型检查、生产构建、ESLint、Prettier、git diff --check 通过。Vitest 6 文件 41 项通过，含十道参考解、派生路径稳定性、矿石已采与未采映射。
- 正式构建触控 Chrome 在根路径和 /classroom/ 子目录分别通过 20 项。检查即时指令、单步、运行、暂停继续、重置、错误保留、删除修改、红绿分支、维修、真实奖励、教师演示及跳关、课堂存档、离线和课程结尾。旧用例在新版独立教师入口下失败，已改为验证底栏仅有教师按钮及对白内部无按钮，保留其他离线断言。
- [长程序专项](../tests/e2e/workkit.spec.ts)在循环体与绿灯分支分别添加十条转向，确认新增后自动滚动，逐步检查第 1、9、10 条活动行位置、循环头边界和底部运行区。复拍设 STAGE5_CAPTURE=1。十关卡图指五关各两种难度，未覆盖任意非课堂数据的无限嵌套。
- 待人工验收重点为教室投影下的路面与机关对比、目标矿石和终点宝石的同时辨识、触控屏上手指操作及后排文字。桌面 Chrome 触控模拟无法代替教室实测。当前停在第五阶段关卡验收。

## 人工复核后修订

[新版实拍](../design/review/adjusted/)覆盖矿石居中与初始次数 1、关卡装饰底色和灯色边框、普通转向卡及删除后重编。上文的直接切换转向为旧版记录，当前已取消。课堂存档恢复已有重复次数。

### 按钮、地块和装饰复核

第三至五关的[基础与进阶实拍](../design/review/polish/)采用延续森林关的蓝白按钮语言。可用蓝色按钮悬停保留底色并提亮；地图保留各主题和可通行性，缩小地块间明暗、色相差距。标题和工具箱装饰复用已入索引的晶体、设备和工具素材。
