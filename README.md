# 机器人星球救援计划

[40 分钟授课手册与五关参考解](docs/classroom-guide.md) · [A4 教师速查表](output/pdf/teacher-card.pdf)

面向小学二年级的编程启蒙课堂互动项目。全班帮助小布收集五颗能量宝石，学习指令、顺序、循环、判断和调试。当前版本可玩指令训练基地、迷宫森林、能量矿洞、智能关卡和程序维修站，每关有基础与进阶练习。启动后点击「开始救援」，再选关。默认开发入口为 `http://localhost:5173/`。

采用 Vite、Vue 3、严格 TypeScript、Pinia、CSS Grid、CSS、GSAP 和 Howler.js。使用 Vitest、Playwright、ESLint 和 Prettier。Node.js 使用 22.12 或更高版本，包管理器及锁文件使用 pnpm。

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

## U 盘单文件版

**[下载最新 U 盘离线包 ZIP](https://github.com/JoshuaYang/robot-planet-rescue/releases/latest/download/robot-planet-rescue-usb.zip)** · [历史版本](https://github.com/JoshuaYang/robot-planet-rescue/releases)

每次推送到 main 后，[离线发布工作流](https://github.com/JoshuaYang/robot-planet-rescue/actions/workflows/usb.yml) 自动构建并断网测试。通过后按提交生成 Release，固定链接指向最新成功发布的版本。请选择 robot-planet-rescue-usb.zip，GitHub 自动附带的 Source code 仅供开发使用。

在开发机运行 `pnpm build:offline`。将 `dist-usb/机器人星球救援计划/` 复制到 U 盘。打开压缩包时先完整解压，再双击「双击开始救援.html」，推荐使用 Chrome 或 Edge。两份 PDF 可单独打印，游戏只需要 HTML 文件，无需安装 Node.js 或启动服务。

进度保存在本机浏览器中。换设备、浏览器、盘符、路径或使用隐私模式后，可能无法续课。请在授课设备提前试开，遇到学校策略限制本地文件时请联系设备管理员。请勿将唯一存档寄托在 U 盘上。

导出后可运行 `node scripts/check-usb.mjs` 检查断网启动、图片解码和刷新恢复。使用 Playwright 的 Chromium，或通过环境变量 `PLAYWRIGHT_CHROMIUM_EXECUTABLE` 指定本机浏览器。授课手册和速查表从 `output/pdf/` 复制，更新教案时需同步更新 PDF。

## GitHub Pages 课堂网址

[在线打开机器人星球救援计划](https://joshuayang.github.io/robot-planet-rescue/)

在授课设备先联网打开，点击右下角齿轮，等到「离线已就绪」再试断网刷新。网站与 U 盘文件各自保存进度。

推送到 `main` 或合并到 `main` 后，[GitHub Actions](https://github.com/JoshuaYang/robot-planet-rescue/actions/workflows/pages.yml) 自动运行单元测试、类型检查和构建，成功后发布到 GitHub Pages。网站仅包含课堂应用和运行资源。可从 Actions 页选择 main 手动重新运行。Pages 来源保持 GitHub Actions，旧 gh-pages 分支只留作历史备份。

本地运行 `pnpm build:pages` 可检查发布文件，输出目录见命令末行。该命令不会推送或发布。U 盘版由独立工作流发布，也可用 `pnpm build:offline` 在本地导出。
