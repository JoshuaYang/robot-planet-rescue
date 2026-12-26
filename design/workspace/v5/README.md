# 第五阶段图集与加工记录

独立生成来源。没有以整幅设计稿作为输入。保留原图集，脚本以实际格界切片。图集为生成原始输出，复现加工使用本地归档，重新生成会有差异。

## 生成提示词

### floors.png

Game terrain sprite atlas, strictly square 4 by 4 grid, 16 cells touching, no gutters, no text. Perfectly flat orthographic top-down bright cute cartoon science fiction puzzle game square board tiles. Each tile FULLY FILLS its cell, light pastel beveled square with fine darker border and white top highlight. No objects or shadows, no scenery. First row all FOUR ice BLUE almost-white cyan laboratory smooth tiles with little variations (one has tiny cyan bars in corner, one faint corner diagonal stripes, one plain, last has subtle hexagonal outline). Second row all FOUR warm pale honey sand cave floor tiles with tiny details of pebbles at corners, sandy texture, bright warm golden and light beige. Third row all FOUR lavender white sci fi laboratory clean lilac floor panels with purple grooves near corners, understated. Fourth row all FOUR pale peach warm ivory metal repair shop floor plates with tiny orange and blue marks near corners. Ultra clean, minimal, no screws, no letters or icons. Matching brightness on each row. Centers completely clear. Full bleed exact squares.

### props.png

Square game sprite sheet, exactly FOUR rows of FOUR separate props each, 16 total. Perfectly regular 4x4 evenly spaced invisible square grid, center every object with 10% empty margin, NO touching. Transparent background. No floors. Cute glossy colorful chunky cartoon sci-fi puzzle board pieces for children. Flat orthographic top-down game icons, no perspective, axis aligned squares with rounded corners. Thick navy outlines, bright clean cel shading light from upper left, centered, no text, no labels. Row 1: a blue white laboratory cargo crate with cyan X, blue science wall block, cute white cyan battery box, blue power generator. Row 2: pile of reddish brown rounded boulders, chunky brown rock outcrop, brown rock with small amber pebbles, large sparkling luminous golden crystal cluster on a rock base. Row 3: purple white sci fi wall block, closed purple sliding door with large red X, open purple door with bright lime arrows and open center, purple robot terminal. Row 4: orange steel cargo box with X, orange tool chest, broken gray repair robot machine with a red X on screen and siren, identical repaired machine with green checkmark on screen. No grid lines or background.

### signals.png

Two isolated game sprite icons SIDE BY SIDE equal size two columns transparent background. Cartoon sci-fi traffic light in chunky purple rounded housing with small yellow safety stripes on base, glossy metallic, front facing, top down game prop, rounded navy outlines, bright clean game art. Left signal has glowing RED top circular lamp with clearly visible white minus bar STOP, bottom lamp almost black. Right signal has dark top lamp and glowing GREEN bottom lamp with large WHITE right pointing arrow. Each two stacked lights. Perfectly aligned two machines. Blank gap center, no lettering or words or numbers, flat transparent background.

## 处理与预览

运行 python3 scripts/workspace_tiles.py（Pillow）。4×4 图集以实际宽度四分坐标取整，地板向内收 4 像素去掉原有粗线，网格由页面统一绘制。道具缩放到 113×113 范围并放入 128×128 透明画布，信号灯按中线分割。哈希、裁切框和源文件见 docs/asset-index.json。地图版本保存在 public/assets/tiles/workspace/v5/，旧资源继续保留。

| 关卡 | 拼接预览 | 资源用途 |
| --- | --- | --- |
| 训练 | [接缝检查](training.png) | 浅蓝面板、箱、墙。基础路线减少纹理，电池与发电机保留在素材库供审核。 |
| 矿洞 | [接缝检查](mine.png) | 地板、岩堆、断岩、含碎石岩、金晶簇。黄色大晶簇可采集，小石点仅装饰。 |
| 判断 | [接缝检查](checkpoint.png) | 紫色地板、墙、门开闭、终端、红绿信号。 |
| 维修 | [接缝检查](workshop.png) | 暖色地板、箱、工具、故障和修复设备。 |

每张预览为 8×3 同倍率方格。检查重点是留边、切口、方格拼缝和成对状态锚点。预览用于检查美术，同一状态的真实通行性见关卡和引擎。
