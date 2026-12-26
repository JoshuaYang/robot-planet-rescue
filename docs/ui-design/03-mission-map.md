# 03 星球任务地图 V2

五个编程关卡已冻结。本页已通过人工验收，视觉与功能冻结。[正式母稿](../../design/ui-mockups/v2/mission-map-master.png) · [左母稿、右实拍](../../design/review/mission-map-v2/comparison.jpg) · [素材预览](../../design/review/mission-map-v2/assets.jpg)

## 构图与操作

以 1920×1080 横屏为基准。蓝绿行星位于下沿。训练、森林、矿洞自左至右，森林略高。智能关卡在右下，维修站在左下，中央为原版五槽飞船与独立平台。导航岛使用轻俯视，编程地图维持平面正交。标题约 43 px，岛名约 33 px，状态约 26 px。名称与状态共用一个横向按钮，中间以细线分隔。宝石在按钮上方独立定位并显式指定更高层级，悬停仅提亮。[悬停实拍](../../design/review/mission-map-v2/hover.png)。整岛为原生按钮，五关各约 499×362 px，基地约 576×362 px。只让美术层上下浮动，按钮不移动。沿用 GemProgress、RobotDialogue 和独立可单击的 TeacherEntry。

SVG 采用 960×540 坐标。1→2→3→4→5→基地，第四关沿地平线绕到左下，第五关折回中央。锁定用浅蓝虚线和锁，开放用金色流光和操作文字，已完成用绿色实线与勾选，协助及跳过用蓝色实线与文字。进入地图时当前按钮和已获宝石短暂弹动，不阻塞操作。系统减少动态效果时关闭动画。

进入权限沿用 canEnter，已完成可再挑战，教师演示和跳过允许补做。收集数读取 earnedGems，发射前基地仅在收集五颗后开放，成功后仍可回看。

## Chrome 实拍

[初始](../../design/review/mission-map-v2/0.png) · [2/5](../../design/review/mission-map-v2/2.png) · [4/5](../../design/review/mission-map-v2/4.png) · [5/5](../../design/review/mission-map-v2/5.png) · [协助与跳过](../../design/review/mission-map-v2/assisted.png) · [补能后基地开放](../../design/review/mission-map-v2/base.png) · [教师面板](../../design/review/mission-map-v2/teacher.png)

构建后执行 `MISSION_CAPTURE=1 npm run test:e2e`，用正式课堂流程和教师操作采集。测试检查进度、路径状态、按钮尺寸及相互遮挡。执行 `python3 scripts/mission_review.py` 生成并排对照与素材预览。并排检查确认主题和排列与母稿一致，主要差异为单行名称与状态、下方路线、方向箭头、独立教师按钮与原版飞船。

## 收尾精修（待人工验收）

发射成功后回到地图，优先提示点「查看成果」重看庆典。发射前按实收判断是否开放基地。

保留岛屿错峰浮动。当前推荐入口外缘缓慢发光，已获得的关卡宝石轮流闪亮。课堂首次完成某关后直接返回地图时，该关宝石额外点亮一次。动效标记仅在当前页面使用，不写入进度。
