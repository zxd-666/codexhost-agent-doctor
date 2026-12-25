# 运行诊断 · Agent Doctor

在 CodexHost 里同时跟进多个 Agent，找出等你审批、断线或反复重试的任务。打开执行时间线，核对最后一次工具返回，再决定从哪里继续。

[下载 v0.9.0 安装包](https://github.com/zxd-666/codexhost-agent-doctor/releases/download/v0.9.0/agent-doctor-v0.9.0.zip) · [English](#english) · [反馈问题](https://github.com/zxd-666/codexhost-agent-doctor/issues)

<img src="assets/monitor.png" width="600" alt="运行监控列出 8 条模拟会话，包含待审批、待回答、断线、定时等待等状态">

本文截图来自插件实际界面，任务和事件均为模拟数据。

## 安装和第一次使用

支持独立 CodexHost 客户端和 CH Web，提供中文与英文。使用 Web 扩展入口，不注入官方 Codex Desktop。无需单独配置 API 密钥或启动服务。

1. 在「插件 → 插件中心」搜索「运行诊断」或 Agent Doctor。若尚未显示，可下载上方安装包，选择「导入插件 → 本地 .zip」，直接选中 ZIP 安装。请使用 Release 附件中的插件包，避开 GitHub 自动生成的源码包。
2. 启用后打开侧栏「运行监控」，确认顶部显示「主动提醒已开启」。点「待处理」查看等你审批或回答的任务。没有待办时，打开任意一条已有会话，点输入框下方的脉搏图标查看最近一轮。
3. 关掉监控面板后仍可收到提醒。只想手动检查时，可在「插件 → 已安装 → 运行诊断」中关闭「主动异常提醒」。

**旧版升级**　先在「已安装」核对版本。CodexHost 0.59.0 导入本地 ZIP 覆盖旧版时，可能出现 `Host could not install or update the extension`。该提示也可能有其他原因。如果日志显示 `Extension installation changed`，先保存需要的恢复上下文和安装包，再卸载旧插件并重新导入。从 v0.6.1 升级到 v0.8.0 后，插件新增本机只读后端，用于在打开诊断抽屉时显示对应 Codex 会话的系统注入记录。

## 从发现异常到继续工作

假设 Agent 正在整理项目周报。文件修改已经返回，随后模型连续重试。先点「查看现场」核对周报，再回原会话确认任务是否仍在执行。若确实中断，可把「周报已写入，请核对交付清单，只补缺失项」填入待核实事项，检查后复制给接手的 Agent。插件不会自动发出这段文字。

### 侧栏 → 运行监控

点「待处理」找出需要审批或回答的问题，点「异常」查看断线、交互失败或 Agent 不可用的会话。点任意一行进入原会话并自动打开运行诊断。标有「AI 勿读」的会话不打开诊断。

- 可搜索标题、Agent 和目录，或按工作目录、Agent 和运行时长组合筛选。计数随筛选条件变化，点状态切换列表。首屏最多 40 条，点「显示更多」继续查看。
- 「全部会话」含未运行会话，所以总数可能大于其余三项之和。未运行不代表已完成。只在宿主提供未结束轮次的开始时间时显示运行时长，缺少开始时间的会话不会计入时长筛选。
- 面板可见时约每 15 秒刷新，收到会话树变化会提前更新。刷新失败保留上次结果并暂停计时。只读到部分状态时会提示列表可能不完整。

### 哪些情况会提醒

![模型连续重试时的提醒卡片，可查看现场或回到原会话](assets/alert.png)

| 触发条件 | 客户端里的提示 |
| --- | --- |
| 有操作待审批或问题待回答 | 右上角显示待处理卡片。系统通知沿用宿主原有功能，插件不会额外发一条 |
| 模型连续重试至少 3 次 | 提示检查模型服务和网络。后续进度已恢复时撤销提示 |
| 运行中断线或重连至少 30 秒 | 检查连接，避免重复提交。闲置会话不会因此弹窗 |
| 连续读不到提醒设置或会话目录 | 显示监控异常并自动重试，也可点刷新 |
| 普通任务 90 秒、一般工具 3 分钟、终端命令 10 分钟未见进展 | 连续两次检查都达到阈值才提醒。若工具输出仍在更新，重新计算时间。计划内休眠不提醒 |

点击「查看会话」返回原会话，点关闭按钮忽略这一次。多条提醒按顺序显示，待处理排在前面。恢复后自动移除，新的轮次、待办编号或异常会再次提醒。有可用轮次或待办标识时，在本机存储最多 100 条忽略或横幅接收记录，24 小时内用于去重。仅存会话、轮次、待办标识和状态，到期不再使用，后续写入时清除。没有活动记录不等于任务已卡死，重发前请先确认原任务的状态。

独立客户端不在前台时，持续断线、连续重试和长时间无进展可使用现有的系统横幅通知。仅在客户端通知已开启、系统已授权且允许横幅时尝试发送。标题和正文只含预设提示，传递会话 ID 供宿主跳转，不带会话标题、路径和对话内容。首次发送未确认成功时，若仍在后台且异常未恢复，下一轮最多补试一次。客户端接收不保证系统最终弹出。不申请权限，不改系统设置。浏览器只显示应用内提醒，切到隐藏标签页会暂停检查。关闭客户端、电脑睡眠或系统暂停窗口时，无法保证提醒送达。

| 查看最近一轮的执行时间线 | 编辑后复制恢复上下文 |
| --- | --- |
| ![限流前发生的重试、文件修改和终端异常](assets/diagnosis.png) | ![主动补入模拟需求和文件名后的现场预览](assets/recovery.png) |

### 单条会话 → 运行诊断

打开一条已有会话，在输入框下方点击脉搏图标。如果待回答的问题遮住输入框，入口移至会话标题栏。点击异常次数可筛选异常返回，按 Esc 或点右上角关闭。工具编号仅在当前轮次内有效，调用和返回使用相同编号。

抽屉展示最近一轮的宿主连接、运行时长、最后活动、工具异常、重试记录和倒序时间线。默认展示最近 40 条事件，可查看更早记录。

- 按颜色和名称筛选系统注入、用户输入、工具调用、AI 输出或运行事件。「系统注入」始终可选。点进去可查看本机记录的基础指令、开发者指令、项目规则、环境信息和本轮运行配置。标有「会话开始时」的内容只代表初始记录，不代表每轮重新注入。终端状态通知按轮合并。服务端未公开的提示词无法查看。
- 点「执行时间线」旁的下载图标，导出整个会话的 Excel 表格（.xlsx）。从第一轮开始按本地时间升序排列，同一时间保留执行顺序，不受抽屉的筛选、折叠或显示条数限制。导出以点击时的宿主记录为准，关闭抽屉或切换会话会取消读取。
- 每行标明轮次、节点及内容。同一轮的工具调用和结果用相同编号关联。长文本按同一序号分行，图片只保留占位。仅有预览或无法匹配本机指令时会标注。表格包含输入、输出、命令和可读取的指令，分享前请检查敏感内容。
- 有详情的节点默认收起。点击可独立展开或收起，点「全部展开」或「全部收起」作用于当前筛选的所有详情。同一轮刷新和切换筛选时保留展开选择。关闭抽屉或换轮后重置。
- 点工具调用或返回都能核对输入和输出，进行中显示宿主提供的实时输出。正文预览常用 Markdown，终端命令、工作目录和输出分开展示，代码保留换行和缩进，长行在窄屏自动折行。多行代码带行号，JSON 参数和常用代码带基础语法高亮。长文本可继续展开，宿主图片可点开查看。预览不会自动加载外部图片。内容可能敏感，截图前请检查。
- 复制诊断摘要会包含这轮全部已识别事件，不受筛选或分页影响。摘要只含预设类别、状态、事件序号与时间，不含原始消息、工具参数、命令、路径和错误文本。

- 按宿主上报的状态展示等待处理、定时休眠、预计唤醒时间及倒计时。模型连续重试至少 3 次时提示检查网络和模型服务。身份验证、额度不足和限流仅按明确的错误码区分。
- 同一轮内比较尚未结束的工具输出长度和末尾 512 字符的临时指纹。等长滚动也能更新最后活动时间。进度判断只保留长度与指纹，未上报、仅中间内容变化等情况仍可能漏检。
- 页面待回答提示与宿主上报的执行状态分别展示。不同实例读取同一条会话，可能把仍在运行的任务报告为中断。请回原实例确认后再重试。缺少可信的结束时间时显示「—」。

### 查看现场与恢复任务

在提醒卡片或会话诊断抽屉里点「查看现场」。查看最近活动、正常返回与异常返回的工具、未返回的操作及建议，再填写「待核实事项」。工具正常返回不保证任务交付完成。请先检查原任务、实际文件和发布回执，再从中断处继续。插件不会自动重发、重启或切换模型。

- 默认预览不带消息正文、原始错误、工具参数或路径。只有点「补入本轮需求和文件名」才会按当前预览对应的会话和轮次读取原文。最多补入 1600 个字符的用户输入和 20 个文件名。仅展示可识别的写入、编辑或工作区变更记录，不分析终端命令，不证明文件实际存在。原文可能有敏感内容，请编辑确认后再点「复制恢复上下文」。不向其他 Agent 发送。
- 最近 40 个出现问题或等待处理的会话各保留一份简要记录，仅保存在当前窗口内存中。出现后续问题时可能更新。重载、关闭窗口或关闭提醒会清空。历史记录缺失时会保留可用提示，不能恢复未记录的工作。


## 数据范围与限制

- 运行监控只覆盖当前 Host 可见的会话。合并同源 session/list、codexhost/sessions/loaded/list 和会话树，按会话 ID 去重，排除已知的空白、草稿、隐藏和归档项。仅对活跃会话补查 session/projections，跳过标题标记「AI 勿读」的会话。关闭主动提醒后，监控页不请求会话历史。分享面板截图前请检查会话名和目录。
- 主动提醒与监控面板共用一次扫描，通常每 15 秒检查一次。面板关闭时优先查最近一页和已知活跃会话，约每分钟补查完整目录。宿主未及时上报的旧会话可能要到完整检查才会发现。打开监控面板、窗口恢复可见或网络恢复时重新完整检查。提醒设置读取失败时约每 10 秒重试。启用提醒时，按需通过 session/page 读取运行中会话的最近一轮。跳过已知的归档、隐藏、标记「AI 勿读」、计划休眠和已明确待处理的会话历史。只在内存中保留判断所需的状态、时间、工具编号与输出长度等信息，序号和轮次不变时复用结果。读取失败期间不据此判断任务卡住。
- 单条会话的诊断抽屉使用 Web 扩展的当前会话接口及同源 session/projections、session/page，分析该会话最近一轮。打开 Codex 诊断抽屉时，插件的只读 Node 后端还会从 Host 本机的 `~/.codex/state_5.sqlite` 查找对应的非归档会话，核对标题、会话 ID 与轮次后，从 `~/.codex/sessions` 中对应的日志提取会话开头和本轮的上下文。不会遍历其他会话，不回传推理记录或工具原文。全局监控和提醒不调用此后端。详情仅在抽屉打开期间保留，按需从同一宿主读取图片和长工具结果，不另存会话内容，不向第三方上传。
- 导出时按批次核对历史轮次，同一秒内无法唯一匹配的轮次不补入本机指令。本机指令仅支持默认 Codex 目录及可识别的索引和日志格式。抽屉显示时优先按原生 ID 匹配，缺失时按唯一的开始秒匹配。不能核对时仍展示宿主事件并在「系统注入」说明。抽屉单轮最多补充 160 条，导出每批最多 2,000 条，每次读取约 900 KB 文字，超出时提示部分可用。分享截图前请检查敏感信息。
- 抽屉可见并运行中时每 5 秒检查一次，序号不变时复用已提取事件。失败后间隔 10 秒再读。关闭或隐藏页面后停止轮询。手动刷新强制重新读取。
- 时间来自宿主，历史回放可能共用时间戳。最后活动不包括重试。普通运行超过 90 秒、一般工具超过 3 分钟、终端命令超过 10 分钟没有新活动时给出提示。阈值仅触发提醒，不判断任务卡死。等待审批、重试、工具异常等取决于宿主是否提供对应事件。0 条重试记录不能排除 Agent 内部重试。
- 连接状态只反映宿主上报的连接，不代表模型、代理、账号或进程健康。完成表示该轮结束，交付物仍需另行验收。插件不会重发、停止或修复任务。
- 独立 CodexHost 客户端 0.59.0 在应用窗口里加载本机 Web 服务，所以这两个入口共用同一份插件。清单中的 desktop 专指官方 Codex Desktop 注入，本包不含该入口。Web 同源接口随宿主版本变化，读不到数据时显示提示。

v0.9.0 在 CodexHost 0.61.0 隔离 Web 实例验证了 ZIP 导入、会话跳转和跨轮次 Excel 下载。截图使用无头 WebKit 和客户端初始化脚本。未在原生客户端窗口实测系统通知或文件选择器。

## English

In the standalone CodexHost app or a browser, import the ZIP from Releases via Plugins → Plugin Center → Import → Local ZIP. On Host 0.59.0, importing over an existing local installation can cause a conflict. Check the installed version first. Save any handoff, uninstall the older plugin and then import the new ZIP.

**View snapshot** from a card or the diagnostic drawer. Review the latest known tool returns and pending work. The optional request excerpt and basenames appear only after an explicit click. Edit before copying. The preview may include sensitive text. No raw output is automatically copied or forwarded. Up to 40 session snapshots are held in memory until reload, shutdown or disabling alerts.

**Proactive alerts** are on by default. Turn them off in the installed plugin’s settings. Without opening the panel, you can see pending approvals or questions, active disconnects lasting at least 30 seconds, three consecutive model retries, and inactivity confirmed across two checks. Open the session or dismiss the current incident. Recovery, a new turn or a new question can trigger a fresh alert. Planned waits are excluded. Up to 100 local acknowledgement keys are used for deduplication for 24 hours. Settings reads retry automatically. Repeated scan or settings errors show a warning. Background checks prioritize recent and known active sessions and do a full pass about once a minute.

While the standalone app is in the background, disconnect, retry and inactivity alerts can use the existing authorized banner channel. The Host handles native approval and question notifications. Banner text omits titles and content. The session ID supports navigation. No system settings are changed. Hidden browser tabs pause checks. Alerts cannot run after the app is closed, and a suspended app may delay them.

Open **Run Monitor** in the sidebar. Select Waiting for approvals or questions, or Issues for reported failures. Search by title, folder or agent and combine filters with a minimum duration. Sessions includes inactive entries. Only open turns with a reported start time qualify for duration filters. A row opens its conversation and diagnostic drawer. Restricted sessions skip diagnostics.

The panel reads the current Host’s catalog, loaded sessions and thread tree. It requests additional projections for active sessions only and shares its scan with alerts. Only when alerts are enabled does the scanner request the latest turn of running sessions. It skips known restricted titles and reuses summaries when the sequence and turn are unchanged. While visible it refreshes about every 15 seconds and on tree changes. Failed refreshes preserve the last snapshot with a warning. Screenshots may reveal titles and folders.

Click the pulse icon in the composer dock of an existing conversation. Filter by system context, user input, tools, AI output or run events. System context stays visible, even when no records are available. It distinguishes session-start instructions, project rules and environment from current-turn configuration, developer messages and grouped terminal notices. Undisclosed server prompts cannot be shown. Details start collapsed. Expand several entries independently or toggle all matching entries. Selections survive refresh and filter changes within the turn and reset on close or a new turn. Both tool entries show inputs and available results. Markdown and formatted JSON support code previews with basic syntax highlighting. Shell commands, working directories and console output appear separately. Long lines wrap without losing indentation. Remote images are not fetched. Inspect sensitive text before sharing. Select the tool issue count to filter events. Escape closes the drawer. Copy includes all recognized events in the latest turn, independent of the current filter.

The timeline download icon exports every turn in the conversation to an Excel workbook, oldest first, regardless of filters or collapsed entries. Tied timestamps keep their execution order. The export reads history as of the click. Closing the drawer or switching conversations cancels the read. Tool calls and returns share a number within each turn. Longer text continues under the same event number. Images use placeholders. Notes flag unavailable local context or preview-only results. Check messages, commands, outputs and local instructions for sensitive information before sharing.

If a question replaces the composer, the pulse icon moves to the conversation header. The drawer distinguishes scheduled waits, user interaction and retries. Progress detection compares output lengths and ephemeral tail fingerprints for pending tools. A rolling or truncated buffer may hide progress. Reminders appear after 90 seconds for general activity, three minutes for tools and ten minutes for shell commands. Check the originating instance before retrying an interrupted turn.

The standalone app loads the same local Web UI. This package does not inject into official Codex Desktop. The diagnostic drawer reads the active session and same-origin projection and history endpoints. While visible it checks a running turn every five seconds and retries failed reads after ten seconds. Details stay in memory while the drawer is open. Images and longer results load on demand from the Host. For local Codex sessions, a read-only Node backend checks the title, ID and turn in the default ~/.codex index and the matching log. It extracts initial and current-turn context when inspecting a session. A requested export also matches earlier turns by unique start second. If the native turn ID is absent, the start second must match uniquely. The monitor and alerts never call this backend. No persistent message storage, third-party uploads or task actions. Diagnostic reports omit message text, raw errors, commands, paths and arguments. Replay times may repeat. Missing events do not prove inactivity, successful delivery or model availability. The v0.9.0 drawer and Excel downloads were tested on isolated Web 0.61.0 in Chromium and WebKit. The native window and system file picker were not tested.

## 本地测试与打包 / Local checks and packaging

```sh
node --test tests/*.mjs
sh package.sh
```

安装包 / Archive `releases/agent-doctor-v0.9.0.zip`

反馈问题时请提供宿主版本、插件版本、操作步骤和脱敏后的诊断摘要。请勿公开真实会话、目录、密钥或未经检查的恢复上下文。

本仓库暂未声明开源许可证。 / No open-source license has been specified.
