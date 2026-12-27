# 01 正式课程封面 V2

已通过人工视觉验收，视觉与功能冻结。[正式母稿](../../design/ui-mockups/v2/course-cover-master.png) · [左母稿、右实拍](../../design/review/course-cover-v2/comparison.jpg) · [素材记录](../../design/course-cover/v2/prompts.json)

仅用于正式课堂封面，练习模式保留原入口。16:9 居中舞台，以 1920×1080 为验收基准。左上五颗宝石为装饰。左侧透明标题占宽 43%，上行「机器人星球」，下行「救援计划」，以一级标题和图片替代文本提供可访问名称。HTML 副标题为「和小布一起，找回五颗能量宝石。」金色主按钮带火箭图标，点击「开始救援」重置本地课堂进度并进入第一幕。要保留并恢复原进度，选择「继续上次救援」。右下共享教师按钮单击打开。

正式封面使用以原版挥手图为参考生成的 bobo-wave-hd.webp（1254×1254），飞船复用 spaceship/spaceship.png。[等比例实拍对照](../../design/review/course-cover-v2/bobo-comparison.png) 左为原图，右为高清版。小布保持原版 A 的天线、脸部、身体及挥手造型，脚底落在舞台宽度约 74%、高度约 77% 处。飞船沿用原版五槽比例，在后方甲板上，比母稿中的飞船略窄。两者以独立椭圆接触阴影落地。只对宝石及主按钮做轻微光效，支持减少动态效果，无音乐与等待。

[离线实拍](../../design/review/course-cover-v2/cover.png) · [有存档](../../design/review/course-cover-v2/resume.png) · [教师入口](../../design/review/course-cover-v2/teacher.png)

构建后运行 `COVER_CAPTURE=1 npm run test:e2e -- course-cover.spec.ts`，首次加载完成后断网刷新，核验图片解码、教师抽屉、剧情、地图返回和恢复课堂。再运行 `python3 scripts/cover_review.py` 生成并排对照。

正式封面增加错峰星光、小布待机、飞船悬浮和底光，开始救援按钮每 8 秒掠过一次高光。按钮位置固定，教师面板打开时暂停，减少动态效果时保持静态。练习入口沿用原样。

正式封面以原版高清姿势开始和结束挥手。每轮挥手三次，待机 8 秒再播放，等待期间保留悬浮。16 FPS，教师面板或页面隐藏时暂停。系统减少动态效果或图集不可用时显示高清静态图。开始救援无需等待。
