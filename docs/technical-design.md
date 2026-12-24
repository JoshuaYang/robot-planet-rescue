# 技术架构（设计建议，未初始化）
用户具备前端开发背景，可交 Codex 在本地继续。原讨论：Nuxt + Vue3 + TypeScript，Pinia 管课堂状态，CSS Grid 地图，CSS/SVG UI，GSAP 动画，Howler.js 音频，LocalStorage 进度；无需后端、数据库、登录，纯前端静态部署，尽量离线。具体版本、依赖、部署选择在用户许可初始化时再确认，本文不承诺当前框架版本/兼容性。

## 模块建议
- domain：Direction、Grid、Tile、Level、Command AST、robot state、progress、reward；纯 TS，不依赖 Vue/DOM。
- engine：解释器/执行事件、碰撞与道具、测试条件、step/run/pause/stop/reset，确定性、有限步数，参考解测试。
- configs：关卡、难度、命令白名单、资产索引、角色对白及回顾，JSON或强类型 TS；避免每关复制引擎。
- stores：课堂会话（已获/装入宝石、勋章、关卡状态），当前关卡编辑器，教师设置（速度、声音、提示、难度、计时）。
- components：Shell、Header/GemProgress、MissionMap、GridBoard、RobotSprite、CommandPalette、ProgramEditor、Dialogue、RewardModal、LaunchSequence、TeacherDrawer。
- services：动画时钟、音频适配器、资源加载、持久化及全屏管理。逻辑与动画隔离，所有定时器和任务切换正确取消。
- scripts：素材盘点、导出裁切规范、资源索引、质量检查；不得覆盖原图。

## 工程接口建议
指令是相对方向；绘制地图坐标 x/y 从0开始；开始和目标必须在范围内且可通行；门/条件状态通过配置或教师切换，测试场景可复现。执行引擎由状态+指令产生事件，失败/成功可测试，不依赖帧率。保存数据带 schemaVersion，非法/旧本地存档能安全回退。配音/音效缺失或自动播放限制不阻断交互，不访问在线音源作为强依赖。
UI 16:9 基准，响应实际大屏尺寸等比适配（必要时 letterbox，不能裁切关键按钮）；避免 CSS 透视造成位置差。点击可替代拖拽，pointer events、触控键盘兼容，所有按钮有明确状态。建议大屏实测触控目标与后排字号，非仅桌面模拟；颜色之外使用图标/文字。禁止背景中写死关键内容。
离线要求：静态打包时本地化字体、素材、音频、依赖，必要时 SW 缓存并验证冷启动/刷新及异常网络；也可使用本地服务器，不能把“静态”误当自动离线。教师全屏退出不清进度，禁止依赖外部登录。
## 测试建议
纯 TS 单元测试（方向、碰撞、重复、条件、奖励去重、非法配置及取消）；关卡参考解执行测试；UI 端到端走完流程与教师操作，触屏、低速设备、全屏、音频关闭、无网验证；图像切片与渲染预览。
