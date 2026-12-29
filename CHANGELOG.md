# 更新记录

这里按课堂体验归纳主要改动。每次成功发布的 U 盘包可在 [GitHub Releases](https://github.com/JoshuaYang/robot-planet-rescue/releases) 按提交查找。

## 未发布

- 优化从基础切换到进阶时小布的配音衔接，同步更新教师资料和授课前审计记录。

## 已发布

### 小布配音与课堂声音

- [角色反馈](https://github.com/JoshuaYang/robot-planet-rescue/commit/f97a4e9552d71962d8424f9132a98d01a923b7f0)　小布的天线、胸灯和头像随说话节奏变化。
- [教师声音控制](https://github.com/JoshuaYang/robot-planet-rescue/commit/623dc3cbc03a10c1909fe0d24a510a7717ab8259)　角色语音和交互音效可分别开关，调整课堂混音和庆典掌声。
- [课堂配音](https://github.com/JoshuaYang/robot-planet-rescue/commit/999e36959e1e0886b95e8b9c97c608f17ad4b0ad)　在[开场四幕](https://github.com/JoshuaYang/robot-planet-rescue/commit/227f2fd4ffe0ab51d48587789b21ecbec73eedd1)的基础上增加 28 条配音，覆盖地图、关卡、奖励、飞船和庆典。发射倒计时与语音同步，支持离线播放。

### 大屏与交互

- [动画偏好](https://github.com/JoshuaYang/robot-planet-rescue/commit/996efaea9afce7dd7649fc777fd68cb47cf583fa)　课堂动画默认开启，教师可独立切换并保留偏好。
- [飞船发射](https://github.com/JoshuaYang/robot-planet-rescue/commit/38f8fbbaa9dc7fc7c3e5d98b6cadf8f4e37be77c)　移除跳过发射动画按钮，升空后自动进入庆典。
- [任务奖励](https://github.com/JoshuaYang/robot-planet-rescue/commit/e9a0ef5d5170b8bd9e9dab0231dab28c879ae1db)　移除短暂出现的跳过动画按钮，底部操作立即可用。
- [第一关](https://github.com/JoshuaYang/robot-planet-rescue/commit/99560d7275333af12486446f60e01ba7c1e72f1f)　基础模式的蓝宝石向右移动一格，更新四步通关测试和教师资料。

### 加载与分发

- [封面加载](https://github.com/JoshuaYang/robot-planet-rescue/commit/e02618544735d16fdbf0adacffbd484c0924183c)　优先加载首屏，按需解码小布挥手图集。
- [图片资源](https://github.com/JoshuaYang/robot-planet-rescue/commit/b42b5c4a15ec03a82f45fde866e6b6bc22a7b2d7)　将课堂 PNG 无损转换为 WebP，精简网页和 U 盘版的发布文件。
- [U 盘自动发布](https://github.com/JoshuaYang/robot-planet-rescue/commit/6abc0430d58744d958a61159477fed37f16ada62)　推送到 main 后自动构建离线包，通过断网测试后发布到 GitHub Releases。
- [在线课堂与单文件版](https://github.com/JoshuaYang/robot-planet-rescue/commit/f95c901469d190fd3e54d39d2e25c51f10101983)　支持 GitHub Pages 自动部署和双击 HTML 离线授课。

[返回项目首页](README.md)
