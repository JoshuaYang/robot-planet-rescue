# 素材清单与工程化准备

已逐张查看 39 张 PNG，输入共 73,139,497 字节。归档副本逐张通过 SHA-256 核验，输入中有 39 个不同哈希。原始中文文件保留在导入位置，英文路径是后续引用入口。八套 UI 为现行视觉参考，五关历史平面稿保留为主题和构图参考。

| 归档目录 | 数量 | 内容 |
|---|---:|---|
| `design/originals/characters` | 6 | 设定与汇总各一，静态、走路、动作、头像各一 |
| `design/originals/tiles` | 5 | 五关瓦片 |
| `design/originals/backgrounds` | 7 | 星球、五关、发射 |
| `design/originals/props`、`gems`、`badges` | 3 | 道具、宝石、勋章各一张 |
| `design/originals/spaceship`、`effects` | 3 | 飞船、发射平台、特效各一张 |
| `design/ui-mockups` | 8 | 最新封面、剧情、地图、编程、奖励、发射、荣誉、教师抽屉 |
| `design/archive/flat-levels`、`early-ui` | 7 | 五关历史平面稿与早期封面、地图 |

机器索引记录原始名、路径、格式、尺寸、比例、字节数、SHA-256、透明像素统计、观察到的布局、质量备注和规划中的正式资源路径。索引里按格编号的输出路径是预留，后续核定边界、语义和命名。用现有 Pillow 运行 `python3 scripts/inventory_assets.py` 可重建副本及索引。 [素材索引](asset-index.json) · [历史与实物映射](source-assets.md)

## 逐张质检

Alpha 列区分无通道、实际含全透明像素、以及仅半透明。比例为像素宽高约分结果。格数按画面点数，格框和角色锚点待加工阶段确认。

| 归档文件 | 尺寸 | 比例 | 字节 | Alpha | 列×行／项数 | 画面与工程备注 |
|---|---:|---:|---:|---|---|---|
| [design/archive/early-ui/mission-map.png](../design/archive/early-ui/mission-map.png) | 1672×941 | 1672:941 | 2,393,976 | 无 | — | 早期浮岛冒险地图和发射基地。 |
| [design/archive/early-ui/title-screen.png](../design/archive/early-ui/title-screen.png) | 1672×941 | 1672:941 | 2,160,765 | 无 | — | 早期开始冒险封面、迫降飞船和五知识图标。 |
| [design/archive/flat-levels/01-command.png](../design/archive/flat-levels/01-command.png) | 1672×941 | 1672:941 | 1,886,913 | 无 | — | 正面网格训练旧稿，右侧程序区；设计要求第1关即时执行。 |
| [design/archive/flat-levels/02-sequence.png](../design/archive/flat-levels/02-sequence.png) | 1672×941 | 1672:941 | 2,155,047 | 无 | — | 早期双栏森林，俯视等大格，仅前进与左右转；示例路线需独立校验。 |
| [design/archive/flat-levels/03-loop.png](../design/archive/flat-levels/03-loop.png) | 1672×941 | 1672:941 | 1,976,245 | 无 | — | 矿洞正面网格、轨道与重复积木旧稿。 |
| [design/archive/flat-levels/04-condition.png](../design/archive/flat-levels/04-condition.png) | 1672×941 | 1672:941 | 1,863,094 | 无 | — | 紫色网格智能门与判断编排旧稿。 |
| [design/archive/flat-levels/05-debug.png](../design/archive/flat-levels/05-debug.png) | 1672×941 | 1672:941 | 1,757,919 | 无 | — | 正面网格维修旧稿，右侧预置错误程序。 |
| [design/originals/backgrounds/checkpoint-bg.png](../design/originals/backgrounds/checkpoint-bg.png) | 1671×941 | 1671:941 | 1,821,225 | 无 | — | 紫色指挥室，装饰门与信号灯。 |
| [design/originals/backgrounds/forest-bg.png](../design/originals/backgrounds/forest-bg.png) | 1671×941 | 1671:941 | 2,130,290 | 无 | — | 森林空地、遗迹和悬浮岛。 |
| [design/originals/backgrounds/launch-bg.png](../design/originals/backgrounds/launch-bg.png) | 1672×941 | 1672:941 | 1,882,258 | 无 | — | 发射场已画中心平台，独立平台用于分层方案。 |
| [design/originals/backgrounds/mine-bg.png](../design/originals/backgrounds/mine-bg.png) | 1671×941 | 1671:941 | 1,946,181 | 无 | — | 金色矿洞，边缘含轨道、矿车与晶体。 |
| [design/originals/backgrounds/planet-bg.png](../design/originals/backgrounds/planet-bg.png) | 1672×941 | 1672:941 | 1,921,283 | 无 | — | 星空、行星和前景观景台。 |
| [design/originals/backgrounds/training-bg.png](../design/originals/backgrounds/training-bg.png) | 1672×941 | 1672:941 | 1,815,935 | 无 | — | 蓝色训练室，中央留空。 |
| [design/originals/backgrounds/workshop-bg.png](../design/originals/backgrounds/workshop-bg.png) | 1670×941 | 1670:941 | 1,944,014 | 无 | — | 橙色车间，机械臂和工具墙。 |
| [design/originals/badges/badges.png](../design/originals/badges/badges.png) | 1536×1024 | 3:2 | 2,158,554 | 有，632,872 个全透明像素 | 3×2／6 | 五关勋章加金色英雄勋章；画面可见渐变背景。 |
| [design/originals/characters/bobo-actions.png](../design/originals/characters/bobo-actions.png) | 1774×887 | 2:1 | 1,190,256 | 有，945,670 个全透明像素 | 4×2／8 | 八姿态；白蓝造型基本一致，欢呼腾空和手持物改变包围盒。 |
| [design/originals/characters/bobo-character-guide.png](../design/originals/characters/bobo-character-guide.png) | 1672×941 | 1672:941 | 1,988,704 | 无 | — | 角色设定母版参考，比例、色板、表情、动作和飞船概念图。 |
| [design/originals/characters/bobo-expressions.png](../design/originals/characters/bobo-expressions.png) | 1774×887 | 2:1 | 1,152,339 | 有，864,574 个全透明像素 | 4×2／8 | 蓝天线、白壳、深屏头像，带情绪符号；按头部中心对齐。 |
| [design/originals/characters/bobo-idle.png](../design/originals/characters/bobo-idle.png) | 2172×724 | 3:1 | 876,059 | 有，998,633 个全透明像素 | 4×1／4 | 下、上、左、右；白蓝配色、蓝天线，无披风或星标；朝向切换需统一脚底中心。 |
| [design/originals/characters/bobo-sprite-overview.png](../design/originals/characters/bobo-sprite-overview.png) | 1774×887 | 2:1 | 2,773,117 | 有，最小值 2，无全透明像素 | — | 带文字合成板：四方向、4×4行走、5个常用动作示例和8头像；各区独立布局。 |
| [design/originals/characters/bobo-walk.png](../design/originals/characters/bobo-walk.png) | 1254×1254 | 1:1 | 1,126,010 | 有，1,006,313 个全透明像素 | 4×4／16 | 行顺序下、上、左、右，各4帧；脚底与轮廓随步态变化，需逐帧校准。 |
| [design/originals/effects/spaceship-effects.png](../design/originals/effects/spaceship-effects.png) | 1774×887 | 2:1 | 1,592,820 | 有，456,604 个全透明像素 | 4×2／8 | 喷焰、烟雾、光环、闪光、尾迹；前四格含金属喷口，部分光效相邻。 |
| [design/originals/gems/gems.png](../design/originals/gems/gems.png) | 2172×724 | 3:1 | 1,280,972 | 有，549,391 个全透明像素 | 5×1／5 | 蓝箭头、绿列表、黄循环、紫分支、橙扳手；边缘可见底色残留。 |
| [design/originals/props/items.png](../design/originals/props/items.png) | 1448×1086 | 4:3 | 1,343,409 | 有，765,077 个全透明像素 | 4×3／12 | 旗、箱、石、路障、电池、钥匙、锁、宝箱、开关、传送器、信号灯、齿轮。 |
| [design/originals/spaceship/launch-platform.png](../design/originals/spaceship/launch-platform.png) | 1774×887 | 2:1 | 1,132,150 | 有，826,672 个全透明像素 | — | 独立斜俯视平台，属发射装饰。 |
| [design/originals/spaceship/spaceship.png](../design/originals/spaceship/spaceship.png) | 1312×1199 | 1312:1199 | 1,390,106 | 有，665,305 个全透明像素 | — | 蓝白正面舰体、青蓝舱、双推进器、五个可见空槽。 |
| [design/originals/tiles/checkpoint.png](../design/originals/tiles/checkpoint.png) | 1254×1254 | 1:1 | 1,968,857 | 无 | 4×4／16 | 地板、红绿灯、门开关、按钮及传感器；成对图形需校准。 |
| [design/originals/tiles/forest.png](../design/originals/tiles/forest.png) | 1254×1254 | 1:1 | 2,678,759 | 有，309 个全透明像素 | 4×4／16 | 草地、泥路、石板、浅水与障碍；多种道具已画在草地上。 |
| [design/originals/tiles/mine.png](../design/originals/tiles/mine.png) | 1254×1254 | 1:1 | 2,033,701 | 无 | 4×4／16 | 岩地、直弯轨道、矿石和矿车；轨道端口需接缝测试。 |
| [design/originals/tiles/training.png](../design/originals/tiles/training.png) | 1254×1254 | 1:1 | 2,337,807 | 有，47,075 个全透明像素 | 4×4／16 | 科技地板、起终点、墙箱路障和终端；描边及部分障碍自带底板。 |
| [design/originals/tiles/workshop.png](../design/originals/tiles/workshop.png) | 1254×1254 | 1:1 | 2,112,798 | 无 | 4×4／16 | 地板、故障维修机器和工具；机器为红绿状态，需同锚点。 |
| [design/ui-mockups/01-title-screen.png](../design/ui-mockups/01-title-screen.png) | 1672×941 | 1672:941 | 2,055,205 | 无 | — | 封面与开始救援；小布有披风、黄色天线及胸前星。 |
| [design/ui-mockups/02-story-dialogue.png](../design/ui-mockups/02-story-dialogue.png) | 1672×941 | 1672:941 | 1,929,539 | 无 | — | 能源危机对白示例，四段进度；小布有黄色天线与星形胸标。 |
| [design/ui-mockups/03-mission-map.png](../design/ui-mockups/03-mission-map.png) | 1671×941 | 1671:941 | 2,169,371 | 无 | — | 五浮岛和中央飞船；中央飞船画出四槽。 |
| [design/ui-mockups/04-programming-workspace.png](../design/ui-mockups/04-programming-workspace.png) | 1672×941 | 1672:941 | 2,024,760 | 无 | — | 三栏迷宫参考，中央等距网格；第二关工具箱误放循环与判断。 |
| [design/ui-mockups/05-mission-complete.png](../design/ui-mockups/05-mission-complete.png) | 1671×941 | 1671:941 | 1,951,649 | 无 | — | 绿色宝石与路线勋章；背景进度仍显示1/5，规则应为2/5。 |
| [design/ui-mockups/06-spaceship-launch.png](../design/ui-mockups/06-spaceship-launch.png) | 1671×941 | 1671:941 | 2,040,847 | 无 | — | 五颗已安装和100%启动状态；正式界面需覆盖0%到100%。 |
| [design/ui-mockups/07-final-victory.png](../design/ui-mockups/07-final-victory.png) | 1671×941 | 1671:941 | 2,258,446 | 无 | — | 英雄勋章、欢呼小布、升空飞船与五能力。 |
| [design/ui-mockups/08-teacher-panel.png](../design/ui-mockups/08-teacher-panel.png) | 1672×941 | 1672:941 | 1,918,117 | 无 | — | 迷宫背景与右侧教师抽屉。 |

## 下一阶段处理顺序

1. 用角色设定和四向静态图锁定蓝白小布。索引记录了四组角色图按近似等分格计算的轮廓边界，阈值为 Alpha ≥128。轮廓下边缘可能包括阴影或道具，须逐帧标注实际脚底中心、处理留白并验证四向走路无明显抖动。
2. 五套瓦片都是 1254×1254 的 4×4 排列，1254 不能整除 4。逐格测边，优先验证可重复地面；用连续铺图检查边线、透明空隙、轨道接缝，确认门、灯和机器状态的锚点。森林与训练部分障碍和底板合画，按图确定整格使用或可分层范围。正式地图用等大正交格。
3. 逐个标注道具、宝石、勋章和特效，检查边缘残色、阴影及独立透明；量飞船五槽、双喷口与平台位置。背景和 UI 接近 16:9，正式背景适配 1920×1080 时保持几何比例。
4. 经确认后将派生图输出至 `public/assets`，补齐逐格语义、尺寸和锚点映射，并通过角色播放、瓦片拼接和飞船合成预览验收。

## 工程化输出

`public/assets` 已输出 160 张正式图片，共约 9.61 MB。上面的尺寸和透明像素统计仍用于原图审计。派生图的实际路径、尺寸、字节数、哈希、原图裁切框、基准点、瓦片通行属性与配置路径见 [JSON 索引](asset-index.json)。原图与英文归档均通过原 SHA-256 核验。

| 类别 | 输出 | 规格与说明 |
|---|---:|---|
| 小布 | 40 | 36 张 256×256 单图，另有静态 4×1、行走 4×4、动作 4×2、表情 4×2 四张图集。静态、行走、动作使用脚底附近基线 (128,225)，头像以 (128,128) 为画布中心。行走所有帧使用同一缩放，保留原始步态和方向轮廓。 |
| 瓦片 | 80 | 各主题 16 张 128×128，按可见边界取实底并统一方格。含用途、默认通行、状态组和轨道出口；最终关卡通行由逻辑配置覆盖。 |
| 道具、宝石、勋章 | 23 | 分别为 128×128、256×256、512×512。道具靠底对齐；宝石和勋章居中。宝石沿原图轮廓限制残色区域。 |
| 飞船与平台 | 2 | 飞船 1024×1024，独立平台 1024×512。五槽坐标、宝石显示框、两个喷口锚点见 [placement.json](../public/assets/spaceship/placement.json)。 |
| 特效 | 8 | 256×256，四档喷焰、烟雾、光环、闪光、尾迹。喷焰仅取原图金属喷口以下的可独立段。 |
| 场景背景 | 7 | 1920×1080 WebP。居中微裁至严格 16:9，再等比缩放。 |

运行 `python3 scripts/process_assets.py` 可重建全部输出与 [离线验收页](../public/assets/review.html)。验收页可直接用浏览器打开，使用同目录资产，无服务依赖。发射默认方案使用发射背景自带平台；独立平台方案切换到星球背景，避免重复平台。

实测覆盖图片解码、尺寸、原图哈希、五套地图浏览器渲染、8 FPS 四向切帧及暂停、静态切换和飞船备用平台与光环切换。五套示例采用等大方格。瓦片本身仍可见原画描边和纹理边界，矿洞预览包含相接直轨、弯轨及旋转／镜像摆放。实际关卡的所有连接组合仍需随地图配置验收。

## 第二阶段界面修订

从已归档的小布动作与头像母版新增三张原像素裁切 PNG，位于 `public/assets/characters/portraits/`。封面使用 `cover-wave.png`，对白使用 `avatar-happy.png` 与 `avatar-confused.png`。各图保留透明留白并登记在 JSON 索引。本次新增后共有 163 张派生图片，之前的 160 张哈希保持一致。

## 第五阶段第二关 · V1.1 新增资源

[工作区母稿](../design/ui-mockups/v2/level-workspace-master.png)是用户确认的视觉参考，仅供对照。独立生成的 [森林图集](../design/forest/v1.1/atlas.png) 和 [灌木图集](../design/forest/v1.1/shrubs.png) 均为 1254×1254，保留在 design/forest/v1.1/。原批次与历史归档继续单独统计。

[森林 V1.1](../public/assets/tiles/forest/v1.1/) 共 16 张 128×128 正交 PNG，中心 (64,64)。四种灌木 bush-a…d、两种花丛 flowers-a…b、两种树 tree-a…b、两种岩石 rock-a…b 对应阻挡格。六种草地 grass-a…f 供通行格使用，起点和终点使用 grass-f 并独立叠加标记和宝石。逻辑通行性取自关卡配置。变体使用 [坐标映射](../src/resources/forest.ts)，不随机。

使用 Pillow 执行 `python3 scripts/forest_tiles.py` 即可从独立图集复现切片及索引。完整加工脚本也调用同一注册函数。每张图的源路径、裁切框、锚点、文件大小、SHA-256 及状态见 [JSON](asset-index.json) 的 derivatives 与 forestV11。运行资源通过 assetUrl 和构建时离线清单解析，设计稿不参与运行渲染。

### 迷宫森林 V1.2

本轮按用户提供的第二张 4×4 独立瓦片表（design/forest/v1.2/atlas.png）重新派生 16 格 128×128 PNG。另生成独立透明装饰图集 leaves.png，输出标题三叶 sprig 和工具箱叶丛 foliage。运行路径 public/assets/tiles/forest/v1.2/，裁切与哈希见 asset-index.json。执行 python3 scripts/forest_tiles.py 可重建 V1.2。旧版保留，装饰不参与地图判定。

### 森林装饰 V1.3

独立生成透明图集 design/forest/v1.3/leaves.png。标题嫩芽 sprig 与工具箱叶丛 foliage 存于 public/assets/tiles/forest/v1.3/，切片位置及 SHA-256 见 asset-index.json。python3 scripts/forest_tiles.py 单独更新本版装饰。地图继续采用 V1.2 瓦片，树、石块和灌木按格宽 95.5% 居中显示。

第五阶段新增三张独立原图集、34 张运行资源及四套拼接预览。[生成提示词和处理记录](../design/workspace/v5/README.md)及[变更清单](../design/review/stage5-assets.csv)。128×128 等格，中心 (64,64)。任务晶体、灯门、维修机状态由运行时选择。docs/asset-index.json 的 workspaceV5 保存源哈希，derivatives 中 tiles/workspace/v5/ 记录切片。旧档案 39 张原图统计保留。构建自动加入离线缓存。

第三至第五关装饰更新：独立透明原图集见 [ornaments-v1/atlas.png](../design/workspace/ornaments-v1/atlas.png)。每关各有一枚标题徽记和一张面板横向小景，运行文件位于 public/assets/ui/workspace/ornaments-v1/。素材索引记录裁区、尺寸和哈希。通过 python3 scripts/workspace_tiles.py 复现切片。

## 冻结版地图增量 V6

[道具原图](../design/workspace/v6/props.png) 按行依次为机柜、能源罐、电路板，零件箱、齿轮、维修台，工业柜、故障设备、低金粒岩石。[维修站地砖](../design/workspace/v6/floors.png) 按行编号 0–3。运行 `python3 scripts/map_art.py` 独立生成 13 张 128×128 PNG 至 `public/assets/tiles/workspace/v6/` 并登记裁切框和 SHA-256。道具按透明边界居中缩放，常规最长边 99，故障设备 111。资源选择见 `src/resources/workspaceTiles.ts`，旧故障图请求由 `src/resources/catalog.ts` 映射，保留所有 V5 文件。

## 星球任务地图 V2

[七张原图](../design/mission-map/v2/) · [生成提示词与参考路径](../design/mission-map/v2/prompts.json) · [独立素材预览](../design/review/mission-map-v2/assets.jpg)

星空 sky 为 RGB，training、forest、mine、checkpoint、workshop、base 为独立 RGBA 透明浮岛。基地空平台在页面叠加原版 spaceship/spaceship.png。母稿仅作视觉参考。执行 `python3 scripts/mission_map.py`，保留背景分辨率，按 Alpha 边界去除透明外边距，浮岛等比缩至 960×720 内，以质量 94 导出至 public/assets/mission-map/v2/。完整加工入口也包含此步骤。asset-index.json 的 missionMapV2 保存原图哈希，derivatives 登记资源路径、处理框、尺寸、锚点、字节数和哈希，构建自动加入离线缓存。

## 正式课程封面 V2

[生成记录](../design/course-cover/v2/prompts.json) · [透明标题](../design/course-cover/v2/logo.png) · [背景原图](../design/course-cover/v2/background.png)

母稿只作生成参考。运行 `python3 scripts/course_cover.py` 将标题（1774×887，RGBA，无损 WebP）及背景（1672×941，RGB，WebP 质量 95）按原尺寸导出至 public/assets/course-cover/v2/。完整素材构建也调用该步骤。asset-index.json 的 courseCoverV2 保存原图 SHA-256，derivatives 登记路径、尺寸、处理框、字节数与哈希。生产构建自动加入离线缓存。角色、飞船与宝石沿用原有资源索引。

封面专用[高清挥手立绘](../design/course-cover/v2/bobo-wave-hd.png)以原始 403×419 挥手图为参考生成，详见[生成记录](../design/course-cover/v2/bobo-wave-hd.json)。同一脚本将 1254×1254 RGBA 原图无损导出为 bobo-wave-hd.webp，其他场景继续使用原素材。

## 开场剧情 V2

[构图母稿](../design/ui-mockups/v2/story-master.png) 仅供对照。四幕复用 course-cover/v2/background.webp、spaceship/launch-platform.png、spaceship/spaceship.png 和原版表情母图。背景生成提示沿用[封面记录](../design/course-cover/v2/prompts.json)，本轮无新增生成式图片或提示词。

运行 `python3 scripts/story.py` 从原版 bobo-actions.png 提取 wave、surprise、think、approval 四个原尺寸透明区域，在 public/assets/story/v2 输出无损 WebP。裁切区域、脚底坐标与 SHA-256 见 asset-index.json。同一脚本按头部中心从 bobo-expressions.png 提取四张 424×376 的 face-*.webp，保留两耳、天线和表情装饰，检查透明边距。全量加工脚本注册这八项。警告与电流为 OpeningStory.vue 内联 SVG，由剧情状态控制，无外部依赖。

## 关卡奖励弹窗 V2

[设计参考](../design/ui-mockups/v2/reward-v2.png) 仅供对照。运行时复用 characters/bobo-actions/celebrate.png、gems/gems 与 badges/badges 中的五组既有索引项。边框、护角、彩屑、灯带、光芒与底座由 [RewardFrame.vue](../src/components/RewardFrame.vue) 内联 SVG 绘制，无新增运行图片或外部下载。

## 救援飞船基地 V2

[新版参考](../design/ui-mockups/v2/launch-v2.png) 仅作对照。上层星空复用 course-cover/v2/background.webp，下层地面与独立平台复用 spaceship/placement.json 的 alternatePlatform。船体、宝石与 effects/flame-full.png 按此文件的槽位及喷口锚点放置。小布沿用 story/v2 的 wave、think、approval 和对应头像，以及 bobo-actions/celebrate 与 bobo-expressions/excited。发光层由 CSS 绘制，未新增运行图片。

## 最终救援庆典 V2

[庆典参考](../design/ui-mockups/v2/celebration-v2.png) 仅作对照。复用 course-cover/v2/background.webp、mission-map/v2/sky.webp、backgrounds/launch-bg.webp 组成星空与地面。左上头像沿用 story/v2/face-happy.webp。五枚勋章直接使用奖励弹窗的 badges/badges/{command,sequence,loop,condition,debug}.png。保留原英雄勋章文件。飞船继续使用 FlightShip 与 placement.json，装饰见 CelebrationDecor.vue。

运行 `python3 scripts/celebration.py` 可从 design/originals/characters/bobo-actions.png 提取 403×405 原尺寸欢呼动作，在 public/assets/celebration/v2/cheer.webp 无损输出。裁切区域、锚点和 SHA-256 记录于 asset-index.json，全量加工脚本同步注册。未生成新角色或改写原图。

[教师控制面板 V2 设计稿](../design/ui-mockups/v2/teacher-panel-v2.png) 仅作视觉参考。运行时沿用 mission-map/v2 的 training、forest、mine、checkpoint、workshop 五张 WebP，图标复用 UiIcon，无新增位图依赖。

教师面板标题底板使用 src/styles/teacher-tab.svg，右侧为圆角双层透光斜边，随 CSS 打包，无外部依赖。

## 课堂交互音效

- [本地音效合集](../public/assets/audio/effects.wav)为 24 kHz、16 位单声道 PCM，共 17 段。独立的[时间索引](../src/services/effects.json)按毫秒记录起点和长度。只在开发时使用源文件，生产离线缓存包含合成后的 WAV。
- [生成脚本](../scripts/sound_effects.py)使用 Python 标准库及固定随机种子。运行 `python3 scripts/sound_effects.py` 同步生成音效和时间索引。按钮、机械动作、宝石、推进气流和闪光均由脚本合成。
- 庆典使用 Sound 生成的短促非语言欢呼，任务编号 `audiogen_6b2fb86983fd438bb593337e003633ce`。保留 [WAV 源文件](../design/audio/cheer.wav)和[配套数据](../design/audio/cheer.dat)。无背景音乐和角色台词。

## 关卡奖励展示图

第三关中央宝石使用 `reward/v2/loop.png`，由 `scripts/process_assets.py` 按原宝石图集的透明间隔取出 406×406 区域，避开小图标左下方过窄的遮罩。五关奖励小布复用 `celebration/v2/cheer.webp`（403×405）。原图和其他场景的游戏图标保留。

## 大屏宝石与小布

`scripts/process_assets.py` 按原图 `design/originals/gems/gems.png` 的透明间隔分离五颗宝石，等比例输出至 `public/assets/gems/v2/`（512 × 512）。保留旧版小图。第三关奖励中央继续用 `reward/v2/loop.png`（406 × 406），保留已校准的尺寸。飞船基地和练习封面复用 `course-cover/v2/bobo-wave-hd.webp`，基地充满后复用 `celebration/v2/cheer.webp`。

## 小布碰撞动作

`scripts/collision.py` 从原版动作图集按完整轮廓导出 `characters/bobo-actions/v2/collision.webp`，440 × 440 无损，保留左耳和右侧撞击标记。旧等分切片保留存档，课堂离线清单使用新版本。

## 标签页图标

`src/styles/bobo-icon.svg` 为小布笑脸的简化矢量图标，沿用蓝色耳罩、天线和青色笑眼。由 Vite 内嵌至开发页、网站和 U 盘单文件，无需单独请求。

## 封面挥手序列

`node scripts/cover-wave.mjs` 用 Playwright Chromium 读取原始高清挥手图，沿用原图圆润的手掌与光照，分层渲染肩部转动、胸部轮廓和提示线，输出 `public/assets/course-cover/v2/wave-frames.webp` 并登记索引。可通过 PLAYWRIGHT_CHROMIUM_EXECUTABLE 指定浏览器。图集按行排列，7 列，每格 544 × 544，使用前 45 帧，覆盖原图坐标 (640,416) 起的局部。全量素材加工保留该图集。样片见 design/review/cover-wave。

## 正式课堂图片的无损 WebP 派生版

- 保留 `docs/asset-index.json` 中的原路径、尺寸和锚点，以及 `public/assets` 内的 PNG。课堂用 PNG 由 `src/resources/classroomAssets.ts` 映射到 `public/assets/lossless/<原相对路径去除扩展名>.webp`，例如 `spaceship/spaceship.png` 对应 `lossless/spaceship/spaceship.webp`。
- 首批 106 张 PNG 共 7,627,114 字节，生成 5,522,600 字节。已有 28 张 WebP 原样保留。正式发布图片共 134 张，合计 12,562,332 字节。
- 改动源图或课堂清单后，在项目根目录运行 `python3 scripts/lossless-images.py`。使用 Node 22.12+、支持 WebP 的 Pillow 和 libwebp 的 cwebp，参数为 `-lossless -exact -m 5`。用 `python3 scripts/lossless-images.py --check` 只核对格式、尺寸、RGBA 和 ICC。派生文件随代码提交，正常构建无需安装图片工具。
- 网页缓存、GitHub Pages 和 U 盘共用映射。普通 Vite 的 dist 目录还含源图和审核资料，统计正式发布体积请使用 `pnpm build:pages` 的 site 目录或 U 盘 HTML。

## 正式发布清单精简

`src/resources/publishedAssets.ts` 只在构建时计算清单。对照第一批发布包，本批剔除旧挥手图和头像 2 张、旧动作 6 张、旧表情 7 张及未选用的瓦片 11 张。保留源文件、派生文件及原索引，106 张无损派生图仍可全部复验。正式包保留 108 张图片，共 11,578,698 字节。

- 地图按五关基础与进阶的真实布局计算，包含矿石下方的地面。训练基地发电机、红绿灯、开关门和维修前后机器单独保留。
- 角色清单保留碰撞、通关、困惑头像和充能完成等条件素材。新增角色或特殊机关时同步更新清单，并在断网状态验证对应场景。

## 开场小布对白
用户提供 voicestudio-146b80d8.wav，选用 B-Robot 版四段 MP3。src/audio/story/act-1.mp3 至 act-4.mp3 依次对应自我介绍、飞船故障、邀请编程和出发。网页构建随离线清单缓存，U 盘构建内嵌。

## 小布课堂配音

用户提供 voicestudio-3ee15959.wav（单声道，24 kHz，16 位，100.807625 秒）。原件在仓库外。使用 Python、NumPy 和 FFmpeg 运行 `python3 scripts/xiaobu_voice.py /path/to/voicestudio-3ee15959.wav`，输出 src/audio/classroom 下的 28 条 MP3。截取区间及 B 版处理见脚本。普通句子使用 0.93 倍速，五个连读数字分别按 0.72 倍速处理。目标响度为 −18 LUFS，保留独立的倒数和升空提示音。

[逐条配音及播放清单](xiaobu-voice-plan.md)按录音顺序列出 11 条基地与庆典、2 条地图、10 条关卡及 5 条奖励语音。开场四幕仍在 src/audio/story 下。网页构建随离线资源缓存，U 盘版内嵌。

### 庆典掌声与声音精修
[掌声](../design/audio/applause.wav)由 Sound 生成，2.2 秒、48 kHz 双声道。沿用原欢呼 cheer.wav。运行 `python3 scripts/sound_effects.py` 将掌声压缩峰值并淡出，与欢呼和轻闪光音合成原有 victory 片段。宝石加入短促的玻璃回声，升空引擎在「出发」之后增强。未增加运行时请求。

### 配音驱动的灯光

运行 `python3 scripts/voice_levels.py` 通过 FFmpeg 从 src/audio/story 和 src/audio/classroom 的 32 条 MP3 提取每 50 毫秒的均方根音量。src/services/voice-levels.json 按文件名存储 0–15 级亮度，替换配音后需重新生成。VoiceLights 以现有角色图像的相对坐标定位，未改动原画。
