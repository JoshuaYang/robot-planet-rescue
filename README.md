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
