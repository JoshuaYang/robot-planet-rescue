# 素材清单与加工规范

状态：等待本地原图导入。以下为预期类别，不代表文件已存在或确认缺失。

| 类别 | 原图目录（design/originals 下） | 建议输出规格 |
|---|---|---|
| 角色、动作、表情 | characters | 地图256×256、剧情1024×1024 PNG |
| 地图瓦片 | tiles | 128×128 PNG |
| 道具障碍 | props | 128×128 PNG |
| 背景 | backgrounds | 1920×1080 WebP |
| 宝石 | gems | 256×256 PNG |
| 勋章 | badges | 512×512 PNG |
| 飞船 | spaceship | 1024×1024 PNG |
| 特效 | effects | 按用途确定 |
| 音频 | audio | 按用途确定 |

UI 原稿存放 design/ui-mockups，保留原分辨率：
- 01-title-screen.png
- 02-story-dialogue.png
- 03-mission-map.png
- 04-programming-workspace.png
- 05-mission-complete.png
- 06-spaceship-launch.png
- 07-final-victory.png
- 08-teacher-panel.png

命名使用英文小写连字符，保留旧版本，不覆盖原图。正式素材放 public/assets 对应分类。角色统一尺寸和锚点，瓦片精确网格对齐，独立物件检查真实 alpha 通道；背景保持16:9。尺寸为初始建议，按实际原图调整，避免拉伸。

## 逐项盘点模板
| ID | 原图路径 | 用途 | 原始尺寸 | 目标路径 | 处理要求 | 状态 |
|---|---|---|---|---|---|---|

## 缺失与异常清单
待导入后填写；目前所有类别及八套 UI 均未在仓库中核验。不要重新生成替代图片。

## 进一步细化
[原始文件名称与建议路径映射](source-assets.md) 共 47 条历史元数据（其中一条已放弃的参考）。[缺失与异常清单](missing-assets.md) 记录等待导入及已知问题。规范细节见 [美术](art-guidelines.md) 与 [角色](character-design.md)。

盘点后建议生成机器可读 manifest（assetId、sourceName、sourcePath、sha256、width、height、format、alpha、atlasRows/Cols、cells[]、anchor、outputPaths、status、notes）。本阶段禁止裁切或改动原文件；规范尺寸是未来输出目标。
