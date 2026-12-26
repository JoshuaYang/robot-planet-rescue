# 《机器人星球救援计划》UI 精修报告

> **后续验收修订（取代下文 02 及 06 的基地补能分支）**　教师直达基地不补能、不弹确认。收集不足五颗时装入和启动均不可用，主动补齐后才可装填。[0/5 实拍](../design/review/ui-polish-after/base-empty.png) · [5/5 实拍](../design/review/ui-polish-after/base-full.png)。提前直达庆典仍需确认。


**结论：批准的七项修改已完成，自动化验证通过，等待人工验收。** 基线为 d7dd048 及其[审计记录](ui-polish-audit.md)。此次未改变执行器、授权规则、宝石或勋章记录、场景路由及美术资源。未调整 05 紧凑屏触控尺寸，未合并 09 宝石进度组件，保留 10 原练习入口。

## 第一批 · 课堂引导

| 编号 | 教师和学生看到的变化 | 修改前 | 修改后 |
|---|---|---|---|
| 01 | 运行中提示点「暂停」再单步。小布正在移动时仍提示等这一步走完。 | [执行中误触](../design/review/ui-polish-audit/more/busy.png) | [运行中](../design/review/ui-polish-after/running.png) · [移动中](../design/review/ui-polish-after/busy.png) |
| 01 | 暂停后点灰色指令，提示点「单步」检查或点「继续」运行。 | [暂停误触](../design/review/ui-polish-audit/checks/pausedtap.png) | [暂停误触](../design/review/ui-polish-after/pausedtap.png) |
| 02 | 临时补能时提示“飞船能源已备好，点「装入能量宝石」吧！”实收数仍为 0/5，五个教师补能标记保留。 | [临时补能](../design/review/ui-polish-audit/more/assist.png) | [临时补能](../design/review/ui-polish-after/assist.png) |
| 03 | 发射成功后回到地图，提示点「查看成果」重看庆典，优先于能源齐备提示。 | [庆典返图](../design/review/ui-polish-audit/more/landed.png) | [庆典返图](../design/review/ui-polish-after/landed.png) |

「重置小布」相关提示明确会恢复初始程序。程序维修站提示恢复最初出错的程序，未改成清空。撞墙后仍保留指令。森林暂停误触的 1280×720 前后图差异仅位于底部文字区。

涉及 [GameWorkspace](../src/components/GameWorkspace.vue)、[ShipLaunch](../src/components/ShipLaunch.vue)、[MissionMap](../src/components/MissionMap.vue)。第一批关卡、课堂和教师面板回归 18 项通过。最终套件另覆盖禁用按钮误触与两种重置提示。

## 第二批 · 确认和辅助信息

| 编号 | 修改前 | 修改后 | 验收要点 |
|---|---|---|---|
| 06 | [统一红色确认](../design/review/ui-polish-audit/extra/confirm0.png) | [进入基地](../design/review/ui-polish-after/confirm0.png) · [进入庆典](../design/review/ui-polish-after/confirm1.png) | 能源不足和已齐备但未发射时，庆典都保留原确认条件及对应问题。 |
| 06 | [补齐](../design/review/ui-polish-audit/extra/confirm2.png) · [重置](../design/review/ui-polish-audit/extra/confirm3.png) | [补齐宝石](../design/review/ui-polish-after/confirm2.png) · [重置整堂课](../design/review/ui-polish-after/confirm3.png) | 补齐用蓝色，整课重置用红色。仅确认后执行。 |
| 07 | [取消后焦点丢失](../design/review/ui-polish-audit/extra/cancel-tab.png) | [Esc 后回到重置按钮](../design/review/ui-polish-after/escape.png) | 进入确认层默认聚焦取消。触控取消、键盘 Esc 均恢复到原按钮，不关闭外层面板。焦点以浏览器断言为准。 |
| 08 | [灰章](../design/review/ui-polish-audit/more/gray.png) · [选择判断](../design/review/ui-polish-audit/checks/grayselect.png) | [灰章](../design/review/ui-polish-after/gray.png) · [选择判断](../design/review/ui-polish-after/grayselect.png) | 按钮名称不变。辅助描述区分「已获得勋章」和「未获得勋章，仍可回顾」。选中与获得独立，灰章仍可点击。 |

[TeacherPanel](../src/components/TeacherPanel.vue) 记录实际触发按钮，等背景解除 inert 后再回焦。连续取消实测时发现原生 Esc 可能关闭外层，已在确认层处理按键并保留原生取消路径。[RescueCelebration](../src/components/RescueCelebration.vue) 只添加 aria-description，不添加可见节点或样式。前后截图并非逐像素相同，灰章静态图差异限于左上头像，选中图差异限于所选勋章区域，未见面板或导航移位。第二批教师面板、庆典和飞船回归 14 项通过。

## 第三批 · 长程序列表

先在第二关用十条转向指令验证列表尾部和中段，再以六条指令复现受阻停下。随后推广至矿洞、智能关卡和维修站。新增 [programScroll.ts](../src/components/workspace/programScroll.ts) 根据卡片实际边界、循环栏高度及剩余空间设置列表可视高度，在 [workspace.css](../src/styles/workspace.css) 为列表保留原来的位置。只使用能放下完整卡片的高度，余量留白。卡片、字号、删除热区、下方运行控件尺寸均未缩小。手动滚动时保留原生浏览能力，追加或执行时重新定位。

| 场景 | 修改前 | 修改后 |
|---|---|---|
| 森林受阻 | [上缘露出半行](../design/review/ui-polish-audit/checks/wall.png) | [受阻](../design/review/ui-polish-after/wall.png) · [第 5 条](../design/review/ui-polish-after/forest-4.png) · [第 10 条](../design/review/ui-polish-after/forest-9.png) |
| 循环栏 | [原长程序](../design/review/ui-polish-audit/stage5/3-long-edit.png) | [编辑](../design/review/ui-polish-after/mine-end.png) · [单步](../design/review/ui-polish-after/mine-step.png) |
| 判断 1280×720 | [原列表](../design/review/ui-polish-audit/checks/long1280.png) | [整行列表](../design/review/ui-polish-after/long1280.png) |
| 判断 1366×768 | [原列表](../design/review/ui-polish-audit/checks/long1366.png) | [整行列表](../design/review/ui-polish-after/long1366.png) |
| 判断 1920×1080 | [原列表](../design/review/ui-polish-audit/checks/long1920.png) | [整行列表](../design/review/ui-polish-after/long1920.png) |
| 维修站 | [原预设程序](../design/review/ui-polish-audit/frozen/5-basic.png) | [追加十条](../design/review/ui-polish-after/repair-end.png) · [从预设程序单步](../design/review/ui-polish-after/repair-step.png) |

**实测取舍。** 智能关卡十条程序末尾原显示第 7–10 行，首行上边缘被截。调整后末尾完整显示第 8–10 行，仍可上滑回看。三种宽度的首个可见删除按钮上边缘距列表顶部从约 −3、−3、−6px 变为 +6、+8、+11px。三组前后图的差异均局限于右侧列表。矿洞与维修站图用于状态检查，非同一分辨率、同一程序的像素对照。

第三批相关回归 14 项通过。新增检查包含滚轮回看、每步高亮卡片边界、可见删除按钮完整性与循环栏避让。初次验证发现循环容器底部内边距导致中段多露出部分按钮，已排除这部分余量。森林和维修站吸附后可能保留 1px 滚动偏移，以首个删除按钮完整可见作为回看标准。

## 最终验证

| 项目 | 结果 |
|---|---|
| TypeScript、ESLint、改动代码 Prettier 检查、git diff --check | 通过 |
| Vitest | 6 个测试文件，43 项通过 |
| 生产构建 | npm run build 通过 |
| Playwright | 正式构建预览，本机 Chrome，4 个 worker，48 项全部通过。分批测试与全量重叠，不累加。 |
| 离线 | 包含在全量测试中。等待服务工作线程接管后断网并刷新，覆盖封面、四幕故事、任务地图、五关与奖励、飞船、庆典、教师面板草稿恢复及演示入口。 |

**人工验收建议。** 优先体验暂停后误触、连续 Esc、矿洞重复栏和判断列表末尾，确认整行留白的取舍。真实教室投影、触控硬件和系统读屏语音尚未实测。当前检查使用浏览器触控模拟、焦点与可访问描述断言。未扩展审计之外的功能，下一步等待验收。
