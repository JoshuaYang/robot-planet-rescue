# Codex 项目指南

先阅读 docs/PROJECT_SPEC.md 和 docs/asset-manifest.md。当前只做素材归档及盘点，不初始化 Nuxt，除非用户明确要求。原图不得覆盖；加工输出到 public/assets。地图严格二维平面，无近大远小。角色以用户确认的原版小布为准。设计稿是参考而非可直接运行的界面。发现缺失或矛盾先记录，不擅自生成替代素材。每次处理保留可复现脚本和资源映射。

## 首次工作必读
1. docs/PROJECT_SPEC.md — 总入口；docs/decision-log.md — 用户明确决策及冲突。
2. docs/teaching-design.md、docs/story-design.md、docs/game-design.md — 课堂及玩法；按任务阅读 docs/level-design/ 与 docs/ui-design/。
3. docs/character-design.md、docs/art-guidelines.md、docs/asset-manifest.md、docs/source-assets.md、docs/missing-assets.md — 原图、规范和待核验问题。
4. docs/teacher-mode.md、docs/technical-design.md、docs/development-roadmap.md、docs/acceptance-criteria.md。

## 当前任务边界
用户已手动下载历史图片，将在本地提供。首先盘点和分类原图，建立可核验清单，不改变源文件字节、不覆盖、不删除旧版本、不擅自重新生成图；如用户把全部图片混放，先识别，再按清单分类并记录源名及 SHA-256。原图目录为 design/originals、design/ui-mockups，旧稿可用 design/archive，最终加工独立输出 public/assets。当前不得初始化 Nuxt、安装依赖或开始开发，除非用户新的明确指令。阶段完成后列出缺失/异常、待确认与下一步。没有实际图片不要声称已验证。

## 长期约束
二年级，40分钟，触控大屏，全班共同完成。核心指令/顺序/调试，循环/判断灵活取舍。原版 A 小布，严格平面逻辑地图，五宝石/五槽/五关及最终英雄勋章；不要复刻弃用 IP。先点击后拖拽，不设评分惩罚或个人榜，错误保留指令。教师抽屉同屏不是权限系统。真实规则和进度以执行引擎为准，不照搬示例图片错误。明确区分已确认、建议、未核验；用户最新指示优先。新增决策更新 decision-log，新增素材更新清单。不得声称读取了完整历史聊天或虚构档案。
