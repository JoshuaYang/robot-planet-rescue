<p align="center"><img src="src/styles/bobo-icon.svg" width="84" alt="小布"></p>
<h1 align="center">机器人星球救援计划</h1>
<p align="center">小学二年级 · 40 分钟编程启蒙 · 全班共用一块触控大屏</p>

**[在线开始救援](https://joshuayang.github.io/robot-planet-rescue/)** · **[下载 U 盘离线包](https://github.com/JoshuaYang/robot-planet-rescue/releases/latest/download/robot-planet-rescue-usb.zip)** · [A4 教师速查表](output/pdf/teacher-card.pdf) · [授课手册 PDF](output/pdf/teacher-guide.pdf) · [更新记录](CHANGELOG.md)

[![课堂封面，点击进入在线课堂](docs/final-audit/cover.jpg)](https://joshuayang.github.io/robot-planet-rescue/)

小布的飞船坏了，五颗能量宝石散落在星球各处。孩子们轮流当小程序员，先说出路线，再给小布下指令。走错了就一起找出出错的那一步，改好再试。最后，全班把宝石装回飞船，一起倒数发射。

## 课前准备

- **在线授课**　用教室电脑打开[课堂网址](https://joshuayang.github.io/robot-planet-rescue/)，点右下角齿轮，等到「离线已就绪」后试一次断网刷新。
- **U 盘授课**　下载并完整解压 `robot-planet-rescue-usb.zip`，复制到 U 盘，用 Chrome 或 Edge 打开「双击开始救援.html」。游戏只需这一个 HTML 文件，无需联网或安装服务。随包两份 PDF 可打印。
- **课前彩排**　打开[独立练习](https://joshuayang.github.io/robot-planet-rescue/?practice=1)试一关，练习不写入正式课堂进度。教师面板可分别开关动画、角色语音和音效。建议到教室后排试听小布的声音。

> **续课请点「继续上次救援」。**「开始救援」会覆盖上一堂课的进度。网页和 U 盘版各自保存在本机浏览器中，进度不会随 U 盘带走。更换浏览器、盘符、文件路径或使用隐私模式都可能影响恢复。

## 40 分钟怎样带全班玩

每关都有基础和进阶两种模式。建议先让全班预测，请一位孩子上台操作，再请另一位解释结果。重点练习说清指令、安排顺序和定位错误，循环与判断可以由教师带做。

| 分钟 | 场景 | 可以问孩子的问题 |
| --- | --- | --- |
| 00–03 | 开场对白 · 手动推进四幕 | 小布需要我们帮它找回什么？ |
| 03–09 | 指令训练基地 · 单步行动 | 小布面朝哪边？连续前进四次会停在哪里？ |
| 09–16 | 迷宫森林 · 排列指令 | 先转弯再前进，和先前进再转弯，结果一样吗？ |
| 16–21 | 能量矿洞 · 循环 | 哪几个动作总是一起重复？ |
| 21–26 | 智能关卡 · 判断 | 同一个程序，遇到红灯和绿灯分别会做什么？ |
| 26–32 | 程序维修站 · 调试 | 撞墙的那一步就是写错的那一步吗？ |
| 32–37 | 飞船基地 · 装入宝石并启动 | 五颗宝石都装好了吗？一起倒数吧！ |
| 37–40 | 救援庆典 · 点按勋章回顾 | 哪一次修改帮小布走对了路？ |

[查看五关参考解和课堂追问](docs/classroom-guide.md) · [教师控制面板说明](docs/teacher-mode.md)

## 课堂实机画面

| 开场对白 | 星球任务地图 |
| --- | --- |
| ![小布讲述救援任务](docs/final-audit/story.jpg) | ![五个关卡和飞船基地](docs/final-audit/map.jpg) |
| **编程闯关** | **任务完成** |
| ![迷宫森林的指令工具箱与程序列表](docs/final-audit/forest.jpg) | ![通关宝石与成就勋章](docs/final-audit/reward.jpg) |
| **飞船基地** | **救援庆典** |
| ![飞船能源启动面板](docs/final-audit/base.jpg) | ![救援成功与勋章回顾](docs/final-audit/celebration.jpg) |

以上画面与封面、教师面板均来自[授课前实机检查](docs/classroom-final-audit.md)。奖励和庆典截图使用演示入口。

### 教师控制面板

单击右下角齿轮可切换关卡、直达场景或进入全屏。进入飞船基地可以查看进度，宝石不足五颗时不能装入或启动。应急操作「补齐宝石」经确认会将五关全部标为完成并补齐勋章。

![教师面板中的关卡导航、场景直达和应急操作](docs/final-audit/teacher.jpg)

## 本地开发

前端使用 Vue 3、严格 TypeScript、Pinia 和 CSS Grid，Vite 负责构建。五关共用由配置驱动的纯 TypeScript 执行器。GSAP 负责动效，Howler.js 播放交互音效。测试使用 Vitest 和 Playwright，代码检查使用 ESLint 和 Prettier。

需要 Node.js 22.12 或更高版本和 pnpm。运行 `pnpm dev` 后访问默认地址 `http://localhost:5173/`。

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm typecheck
pnpm lint
pnpm format:check
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

静态部署发布 `dist/`。使用 HTTPS 或 localhost 访问生产构建，首次联网加载并完成离线缓存后可以断网重新打开。同一设备完全无网时，也可以使用预先复制的构建文件在本机启动 `pnpm preview`。子目录部署使用例如 `VITE_BASE_PATH=/classroom/ pnpm build`。

- [第三阶段交付记录](docs/stage-03.md)
- [第二阶段交付记录](docs/stage-02.md)
- [项目设计说明](docs/PROJECT_SPEC.md) · [技术架构](docs/technical-design.md) · [开发路线图](docs/development-roadmap.md)
- [素材清单](docs/asset-manifest.md) · [JSON 索引](docs/asset-index.json) · [素材验收页](public/assets/review.html)
- `design/` 保留原图、设计稿与归档，`public/assets/` 是正式派生资源，`scripts/` 保留加工脚本。

第四阶段 A 正式入口为应用根路径，按「封面 → 小布对白 → 星球任务地图」进入课堂。独立验收入口为 `/?practice=1`，不写入课堂进度。[第四阶段 A 验收记录](docs/stage-04a.md)

第四阶段 B 接通关卡奖励、飞船发射和集体荣誉。可在入口追加 `?demo=reward`、`?demo=launch` 或 `?demo=celebration` 分别验收，详见[交付记录](docs/stage-04b.md)。

第四阶段 C 的教师验收入口为 `/?teacher=true`。详情见[交付记录](docs/stage-04c.md)与[下一阶段视觉优化清单](docs/visual-backlog.md)。

## 构建与发布

### U 盘单文件版

[历史版本](https://github.com/JoshuaYang/robot-planet-rescue/releases)

每次推送到 main 后，[离线发布工作流](https://github.com/JoshuaYang/robot-planet-rescue/actions/workflows/usb.yml) 自动构建并断网测试。通过后按提交生成 Release，固定链接指向最新成功发布的版本。请选择 robot-planet-rescue-usb.zip，GitHub 自动附带的 Source code 仅供开发使用。

在开发机运行 `pnpm build:offline`。将 `dist-usb/机器人星球救援计划/` 复制到 U 盘。打开压缩包时先完整解压，再双击「双击开始救援.html」，推荐使用 Chrome 或 Edge。两份 PDF 可单独打印，游戏只需要 HTML 文件，无需安装 Node.js 或启动服务。

进度保存在本机浏览器中。换设备、浏览器、盘符、路径或使用隐私模式后，可能无法续课。请在授课设备提前试开，遇到学校策略限制本地文件时请联系设备管理员。请勿将唯一存档寄托在 U 盘上。

导出后可运行 `node scripts/check-usb.mjs` 检查断网启动、图片解码和刷新恢复。使用 Playwright 的 Chromium，或通过环境变量 `PLAYWRIGHT_CHROMIUM_EXECUTABLE` 指定本机浏览器。授课手册和速查表从 `output/pdf/` 复制，更新教案时需同步更新 PDF。

### GitHub Pages 课堂网址

[在线打开机器人星球救援计划](https://joshuayang.github.io/robot-planet-rescue/)

在授课设备先联网打开，点击右下角齿轮，等到「离线已就绪」再试断网刷新。网站与 U 盘文件各自保存进度。

推送到 `main` 或合并到 `main` 后，[GitHub Actions](https://github.com/JoshuaYang/robot-planet-rescue/actions/workflows/pages.yml) 自动运行单元测试、类型检查和构建，成功后发布到 GitHub Pages。网站仅包含课堂应用和运行资源。可从 Actions 页选择 main 手动重新运行。Pages 来源保持 GitHub Actions，旧 gh-pages 分支只留作历史备份。

本地运行 `pnpm build:pages` 可检查发布文件，输出目录见命令末行。该命令不会推送或发布。U 盘版由独立工作流发布，也可用 `pnpm build:offline` 在本地导出。
