export default String.raw`
/* ===== tokens.css ===== */
/* 张张设计规范 1.3（2026-11-26）· 由 scripts/sync_from_spec.py 从规范 HTML 生成，不要手改 */
.adm-root {
  --brand-deep: #0B3D0F;
  --brand: #1F6B14;
  --brand-hover: #165410;
  --leaf: #2E8B1F;
  --accent-soft: #8FBF4A;
  --green-soft: #E3EFD3;
  --green-line: #B9D79A;
  --orange: #D9731A;
  --orange-line: #F0B67A;
  --orange-soft: #FDEBD6;
  --orange-ink: #7A3408;
  --purple: #7A5BB5;
  --purple-line: #CDBFE3;
  --purple-soft: #F0EBF8;
  --purple-ink: #4A2F78;
  --bg-page: #F5F9EF;
  --bg-panel: #EDF3E2;
  --surface: #FFFFFF;
  --line: #DCE7D3;
  --line-strong: #C3D4B4;
  --control-border: #7D8F7A;
  --ink: #14261A;
  --ink-2: #4A6350;
  --ink-3: #62775F;
  --ink-disabled: #7D8F7A;
  --danger: #B3261E;
  --danger-hover: #8F1D18;
  --danger-soft: #FCEBEA;
  --danger-line: #F0B8B4;
  --danger-fill: #B3261E;
  --danger-fill-hover: #8F1D18;
  --on-danger-fill: #FFFFFF;
  --btn-primary-bg: #1F6B14;
  --btn-primary-bg-hover: #165410;
  --btn-primary-bg-active: #0B3D0F;
  --btn-primary-text: #FFFFFF;
  --btn-disabled-bg: #DCE5CF;
  --btn-disabled-text: #7D8F7A;
  --hover-bg: #EDF3E2;
  --press-bg: #E3EFD3;
  --hover-tint: rgba(31,107,20,.08);
  --press-tint: rgba(31,107,20,.14);
  --icon-hover: rgba(20,38,26,.06);
  --focus-ring: #1F6B14;
  --focus-glow: rgba(31,107,20,.18);
  --tab-active-bg: #FFFFFF;
  --tab-active-text: #1F6B14;
  --knob: #FFFFFF;
  --avatar-bg: #1F6B14;
  --on-avatar: #FFFFFF;
  --toast-bg: #14261A;
  --toast-text: #F2F8EC;
  --toast-accent: #8FBF4A;
  --overlay: rgba(11,61,15,.35);
  --scroll-thumb: #C3D4B4;
  --st-proposed: #8A9A86;
  --st-todo: #8A9A86;
  --st-doing: #2E8B1F;
  --st-waiting: #D9731A;
  --st-done: #1F6B14;
  --st-archived: #B8C4B3;
  --pri-high: #D9731A;
  --pri-mid: #4A6350;
  --pri-low: #7D8F7A;
  --pri-off: #CBD8BF;
  --shadow-hover: 0 2px 8px rgba(11,61,15,.08);
  --shadow-pop: 0 8px 24px rgba(11,61,15,.12), 0 2px 6px rgba(11,61,15,.08);
  --shadow-modal: 0 16px 48px rgba(11,61,15,.18);
  --select-arrow: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%234A6350' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  --font-sans: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif;
  --font-mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  --text-hero: 500 36px/44px var(--font-sans);
  --text-display: 500 28px/36px var(--font-sans);
  --text-title: 700 24px/32px var(--font-sans);
  --text-number: 500 24px/32px var(--font-sans);
  --text-lead: 400 16px/26px var(--font-sans);
  --text-section: 500 16px/24px var(--font-sans);
  --text-body: 400 14px/22px var(--font-sans);
  --text-body-strong: 500 14px/22px var(--font-sans);
  --text-small: 400 13px/20px var(--font-sans);
  --text-caption: 400 12px/18px var(--font-sans);
  --sp-1: 4px;
  --sp-2: 8px;
  --sp-3: 12px;
  --sp-4: 16px;
  --sp-5: 20px;
  --sp-6: 24px;
  --sp-7: 32px;
  --sp-8: 48px;
  --sp-9: 64px;
  --sp-10: 80px;
  --r-xs: 4px;
  --r-sm: 6px;
  --r-ctl: 8px;
  --r-card: 12px;
  --r-modal: 16px;
  --r-pill: 999px;
  --h-ctl: 36px;
  --h-ctl-sm: 32px;
  --h-ctl-touch: 44px;
  --topbar-h: 56px;
  --sidebar-w: 240px;
  --rail-w: 208px;
  --rail-w-mini: 68px;
  --drawer-w: 280px;
  --col-w: 280px;
  --content-max: 1600px;
  --read-max: 960px;
  --measure: 720px;
  --tool-max: 640px;
  --chat-max: 720px;
  --dur-fast: 100ms;
  --dur-base: 180ms;
  --dur-slow: 300ms;
  --ease: cubic-bezier(0.2, 0.8, 0.2, 1);
  --z-sticky: 10;
  --z-dropdown: 100;
  --z-overlay: 1000;
  --z-modal: 1010;
  --z-toast: 2000;
  --z-tooltip: 3000;
  --type-growth: var(--leaf);
  --type-recovery: var(--orange);
  --type-maintain: var(--purple);
  color-scheme: light;
}

/* ===== base.css ===== */
/* 张张设计规范 · 基础样式。依赖 tokens.css；只用令牌，不写色值。 */

*, *::before, *::after { box-sizing: border-box; }

.adm-root {
  -webkit-text-size-adjust: 100%;
  scroll-padding-top: calc(var(--topbar-h) + var(--sp-4));
  scrollbar-color: var(--scroll-thumb) transparent;
}

.adm-root {
  margin: 0;
  background: var(--bg-page);
  color: var(--ink);
  font: var(--text-body);
  -webkit-font-smoothing: antialiased;
}

h1, h2, h3, h4, h5, p, figure, blockquote { margin: 0; }
ul, ol { margin: 0; padding-left: var(--sp-5); }
img { display: block; max-width: 100%; height: auto; }
button, input, select, textarea { font: inherit; color: inherit; }
button { cursor: pointer; }

a { color: var(--brand); text-decoration: none; }
a:hover { color: var(--brand-hover); text-decoration: underline; text-underline-offset: 4px; }

:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
::selection { background: var(--green-soft); color: var(--ink); }
::placeholder { color: var(--ink-3); opacity: 1; }

/* 图标：<svg class="zb-icon"><use href="icons.svg#plus"/></svg> */
.zb-icon {
  width: 16px; height: 16px; flex: none;
  fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round;
}
.zb-icon--14 { width: 14px; height: 14px; }
.zb-icon--20 { width: 20px; height: 20px; }

/* 字阶：只用这些档位 */
.zb-text-hero { font: var(--text-hero); }
.zb-text-display { font: var(--text-display); }
.zb-text-title { font: var(--text-title); color: var(--brand-deep); }
.zb-text-number { font: var(--text-number); font-variant-numeric: tabular-nums; }
.zb-text-lead { font: var(--text-lead); }
.zb-text-section { font: var(--text-section); }
.zb-text-body { font: var(--text-body); }
.zb-text-strong { font: var(--text-body-strong); }
.zb-text-small { font: var(--text-small); }
.zb-text-caption { font: var(--text-caption); }
@media (max-width: 767px) { .zb-text-hero { font: var(--text-display); } }

.zb-ink-2 { color: var(--ink-2); }
.zb-ink-3 { color: var(--ink-3); }
.zb-num { font-variant-numeric: tabular-nums; }
.zb-mono { font-family: var(--font-mono); }
.zb-truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.zb-clamp-3 { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.zb-sr-only {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
}

/* 行内代码与键帽 */
.zb-code, :not(pre) > code {
  font: 12px/18px var(--font-mono);
  background: var(--bg-panel);
  box-shadow: inset 0 0 0 1px var(--line);
  border-radius: var(--r-xs);
  padding: 0 var(--sp-1);
}
.zb-kbd, kbd {
  font: 12px/18px var(--font-mono);
  padding: 0 var(--sp-1);
  border: 1px solid var(--line-strong);
  border-bottom-width: 2px;
  border-radius: var(--r-xs);
  background: var(--surface);
  color: var(--ink);
}
pre.zb-pre {
  margin: 0;
  font: 12px/18px var(--font-mono);
  padding: var(--sp-3) var(--sp-4);
  background: var(--bg-panel);
  border: 1px solid var(--line);
  border-radius: var(--r-ctl);
  overflow-x: auto;
}

/* 通用排布：间距由父容器的 gap 决定，组件自身不带外边距 */
.zb-stack { display: flex; flex-direction: column; gap: var(--stack-gap, var(--sp-4)); }
.zb-stack--4 { --stack-gap: var(--sp-1); }
.zb-stack--8 { --stack-gap: var(--sp-2); }
.zb-stack--12 { --stack-gap: var(--sp-3); }
.zb-stack--24 { --stack-gap: var(--sp-6); }
.zb-stack--32 { --stack-gap: var(--sp-7); }
.zb-stack--48 { --stack-gap: var(--sp-8); }
.zb-cluster { display: flex; flex-wrap: wrap; align-items: center; gap: var(--cluster-gap, var(--sp-2)); }
.zb-cluster--12 { --cluster-gap: var(--sp-3); }
.zb-cluster--16 { --cluster-gap: var(--sp-4); }
.zb-spacer { flex: 1; }

/* 响应式显隐：窄 <768，中 768–1199，宽 ≥1200（重复类名提高权重，不用 !important） */
@media (max-width: 767px) { .zb-hide-sm.zb-hide-sm.zb-hide-sm { display: none; } }
@media (min-width: 768px) { .zb-only-sm.zb-only-sm.zb-only-sm { display: none; } }
@media (max-width: 1199px) { .zb-only-lg.zb-only-lg.zb-only-lg { display: none; } }
@media (min-width: 1200px) { .zb-hide-lg.zb-hide-lg.zb-hide-lg { display: none; } }

/* ===== components.css ===== */
/* 张张设计规范 · 公共组件（zb- 前缀，修饰符 --，子元素 __）。只用令牌。
   对照规范章节：按钮、表单、标签与状态、页签、卡片与看板、留言与头像、空状态、反馈与浮层、
   应用导航、页头与筛选、下拉、列表与记录、统计与表格、会话控制台、加载与错误。 */

/* ================= 按钮 ================= */
.zb-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: var(--sp-2);
  height: var(--h-ctl); padding: 0 var(--sp-4);
  border: 1px solid transparent; border-radius: var(--r-ctl);
  background: none; color: var(--ink);
  font: var(--text-body-strong); line-height: 1; white-space: nowrap; text-decoration: none;
  cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease), border-color var(--dur-fast) var(--ease), color var(--dur-fast) var(--ease);
}
.zb-btn:hover { text-decoration: none; }
.zb-btn--primary { background: var(--btn-primary-bg); color: var(--btn-primary-text); }
.zb-btn--primary:hover { background: var(--btn-primary-bg-hover); color: var(--btn-primary-text); }
.zb-btn--primary:active { background: var(--btn-primary-bg-active); }
.zb-btn--secondary { background: var(--surface); border-color: var(--line-strong); color: var(--ink); }
.zb-btn--secondary:hover { background: var(--hover-bg); color: var(--ink); }
.zb-btn--secondary:active { background: var(--press-bg); }
.zb-btn--ghost { color: var(--brand); }
.zb-btn--ghost:hover { background: var(--hover-tint); color: var(--brand); }
.zb-btn--ghost:active { background: var(--press-tint); }
.zb-btn--danger { background: var(--surface); color: var(--danger); border-color: var(--danger); }
.zb-btn--danger:hover { background: var(--danger-soft); color: var(--danger); }
.zb-btn--danger-solid { background: var(--danger-fill); color: var(--on-danger-fill); }
.zb-btn--danger-solid:hover { background: var(--danger-fill-hover); color: var(--on-danger-fill); }
.zb-btn:disabled, .zb-btn[aria-disabled="true"] {
  background: var(--btn-disabled-bg); color: var(--btn-disabled-text); border-color: transparent; cursor: not-allowed;
}
.zb-btn--ghost:disabled, .zb-btn--icon:disabled { background: none; }
.zb-btn--sm { height: var(--h-ctl-sm); padding: 0 var(--sp-3); font-size: 13px; }
.zb-btn--touch { height: var(--h-ctl-touch); }
.zb-btn--block { width: 100%; }
@media (prefers-reduced-motion: no-preference) { .zb-btn:active:not(:disabled) { transform: scale(.98); } }

/* 纯图标按钮：必须有 aria-label 和 tooltip（title 或 data-tip） */
.zb-btn--icon { width: 32px; height: 32px; padding: 0; color: var(--ink-2); border: 0; }
.zb-btn--icon:hover { background: var(--icon-hover); color: var(--ink); }
.zb-btn--icon.zb-btn--danger-hover:hover { background: var(--danger-soft); color: var(--danger); }
.zb-btn--icon.zb-btn--lg { width: 36px; height: 36px; }

/* 加载：保留文案，前面放 16px 旋转图标 */
.zb-spinner {
  display: inline-block; width: 16px; height: 16px; flex: none;
  border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%;
}
@media (prefers-reduced-motion: no-preference) { .zb-spinner { animation: zb-spin .8s linear infinite; } }
@keyframes zb-spin { to { transform: rotate(360deg); } }

/* ================= 表单 ================= */
.zb-field { display: flex; flex-direction: column; gap: var(--sp-2); min-width: 0; }
.zb-field__label { font: var(--text-small); font-weight: 500; color: var(--ink); }
.zb-field__req { color: var(--danger); margin-left: var(--sp-1); }
.zb-field__help, .zb-field__error { font: var(--text-caption); margin-top: calc(var(--sp-1) - var(--sp-2)); }
.zb-field__help { color: var(--ink-3); }
.zb-field__error { display: flex; align-items: center; gap: var(--sp-1); color: var(--danger); }

.zb-input, .zb-select, .zb-textarea {
  width: 100%; height: var(--h-ctl); padding: 0 var(--sp-3);
  border: 1px solid var(--control-border); border-radius: var(--r-ctl);
  background: var(--surface); color: var(--ink); font: var(--text-body);
  transition: border-color var(--dur-fast) var(--ease), box-shadow var(--dur-fast) var(--ease);
}
.zb-input:hover, .zb-select:hover, .zb-textarea:hover { border-color: var(--ink-3); }
.zb-input:focus, .zb-select:focus, .zb-textarea:focus {
  outline: none; border-color: var(--brand); box-shadow: 0 0 0 3px var(--focus-glow);
}
.zb-input[aria-invalid="true"], .zb-select[aria-invalid="true"], .zb-textarea[aria-invalid="true"] { border-color: var(--danger); }
.zb-input:disabled, .zb-select:disabled, .zb-textarea:disabled {
  background: var(--bg-panel); color: var(--ink-disabled); border-color: var(--line); cursor: not-allowed;
}
.zb-input--sm { height: var(--h-ctl-sm); }
.zb-select {
  appearance: none; padding-right: calc(var(--sp-3) * 2 + 16px);
  background: var(--surface) var(--select-arrow) no-repeat right var(--sp-3) center;
}
.zb-textarea { height: auto; min-height: calc(22px * 2 + var(--sp-2) * 2 + 2px); padding: var(--sp-2) var(--sp-3); resize: vertical; }

.zb-check { display: inline-flex; align-items: center; gap: var(--sp-2); cursor: pointer; }
.zb-check input { width: 16px; height: 16px; margin: 0; accent-color: var(--btn-primary-bg); }

/* 开关：<button class="zb-switch" role="switch" aria-checked="false" aria-label="…"></button> */
.zb-switch {
  position: relative; width: 36px; height: 20px; padding: 0; flex: none;
  border: 0; border-radius: var(--r-pill); background: var(--control-border); cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease);
}
.zb-switch::after {
  content: ''; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px;
  border-radius: 50%; background: var(--knob); transition: transform var(--dur-base) var(--ease);
}
.zb-switch[aria-checked="true"] { background: var(--btn-primary-bg); }
.zb-switch[aria-checked="true"]::after { transform: translateX(16px); }

/* ================= 标签、状态、优先级 ================= */
.zb-tag {
  display: inline-flex; align-items: center; gap: var(--sp-1);
  height: 22px; padding: 0 var(--sp-2);
  border: 1px solid var(--line); border-radius: var(--r-pill);
  background: var(--bg-panel); color: var(--ink-2);
  font: 500 12px/1 var(--font-sans); white-space: nowrap;
}
.zb-tag--compact { height: 20px; }
.zb-tag--green, .zb-tag--growth { background: var(--green-soft); color: var(--brand); border-color: var(--green-line); }
.zb-tag--orange, .zb-tag--recovery { background: var(--orange-soft); color: var(--orange-ink); border-color: var(--orange-line); }
.zb-tag--purple, .zb-tag--maintain { background: var(--purple-soft); color: var(--purple-ink); border-color: var(--purple-line); }
.zb-tag--danger { background: var(--danger-soft); color: var(--danger); border-color: var(--danger-line); }
.zb-tag--surface { background: var(--surface); }

/* 事项状态点（形态 + 文字） */
.zb-st { position: relative; display: inline-block; width: 10px; height: 10px; border-radius: 50%; flex: none; }
.zb-st--proposed { border: 1.5px solid var(--st-proposed); }
.zb-st--todo { background: var(--st-todo); }
.zb-st--doing { border: 1.5px solid var(--st-doing); background: linear-gradient(90deg, var(--st-doing) 50%, transparent 50%); }
.zb-st--waiting { background: var(--st-waiting); }
.zb-st--done { background: var(--st-done); }
.zb-st--done::after {
  content: ''; position: absolute; left: 3.5px; top: 1.5px; width: 3px; height: 5.5px;
  border: solid var(--surface); border-width: 0 1.5px 1.5px 0; transform: rotate(45deg);
}
.zb-st--archived { background: var(--st-archived); }

/* 类型圆点 */
.zb-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; flex: none; background: var(--ink-3); }
.zb-dot--growth { background: var(--type-growth); }
.zb-dot--recovery { background: var(--type-recovery); }
.zb-dot--maintain { background: var(--type-maintain); }

/* 优先级三格信号：旁边必须有文字（高 / 中 / 低） */
.zb-pri { display: inline-flex; align-items: flex-end; gap: 2px; height: 12px; flex: none; }
.zb-pri i { display: block; width: 3px; border-radius: 1px; background: var(--pri-off); }
.zb-pri i:nth-child(1) { height: 5px; } .zb-pri i:nth-child(2) { height: 8px; } .zb-pri i:nth-child(3) { height: 12px; }
.zb-pri--high i { background: var(--pri-high); }
.zb-pri--mid i:nth-child(-n+2) { background: var(--pri-mid); }
.zb-pri--low i:nth-child(1) { background: var(--pri-low); }
.zb-pri--lg { height: 18px; }
.zb-pri--lg i { width: 5px; }
.zb-pri--lg i:nth-child(1) { height: 8px; } .zb-pri--lg i:nth-child(2) { height: 13px; } .zb-pri--lg i:nth-child(3) { height: 18px; }

/* ================= 页签、分段控件、筛选标签 ================= */
.zb-tabs { display: flex; gap: var(--sp-6); border-bottom: 1px solid var(--line); overflow-x: auto; scrollbar-width: none; }
.zb-tabs__item {
  flex: none; height: 40px; padding: 0; margin-bottom: -1px;
  border: 0; border-bottom: 2px solid transparent; background: none;
  color: var(--ink-2); font: var(--text-body); cursor: pointer;
}
.zb-tabs__item:hover { color: var(--ink); }
.zb-tabs__item[aria-selected="true"], .zb-tabs__item.is-active { color: var(--brand); font-weight: 500; border-color: var(--brand); }

.zb-seg { display: inline-flex; padding: var(--sp-1); border-radius: var(--r-ctl); background: var(--bg-panel); }
.zb-seg__item {
  position: relative; display: inline-flex; align-items: center; gap: var(--sp-1);
  height: 28px; padding: 0 var(--sp-3);
  border: 1px solid transparent; border-radius: var(--r-xs); background: none;
  color: var(--ink-2); font: 13px/20px var(--font-sans); white-space: nowrap; cursor: pointer;
}
.zb-seg__item::after { content: ''; position: absolute; inset: calc(var(--sp-1) * -1) 0; }
.zb-seg__item:hover { color: var(--ink); }
.zb-seg__item[aria-pressed="true"], .zb-seg__item[aria-selected="true"], .zb-seg__item.is-active {
  background: var(--tab-active-bg); color: var(--tab-active-text); font-weight: 500; border-color: var(--line);
}

.zb-chip {
  position: relative; height: 28px; padding: 0 var(--sp-3);
  border: 1px solid var(--line); border-radius: var(--r-pill); background: var(--surface);
  color: var(--ink-2); font: 13px/20px var(--font-sans); white-space: nowrap; cursor: pointer;
}
.zb-chip::after { content: ''; position: absolute; inset: -2px 0; }
.zb-chip:hover { background: var(--hover-bg); }
.zb-chip[aria-pressed="true"], .zb-chip.is-active { background: var(--green-soft); border-color: var(--green-line); color: var(--brand); font-weight: 500; }

/* ================= 卡片、看板列 ================= */
.zb-card {
  position: relative; overflow: hidden;
  background: var(--surface); border: 1px solid var(--line); border-radius: var(--r-card);
  padding: var(--sp-3);
  transition: box-shadow var(--dur-base) var(--ease);
}
.zb-card--pad-16 { padding: var(--sp-4); }
.zb-card--pad-24 { padding: var(--sp-6); }
.zb-card--high { padding-left: var(--sp-4); }
.zb-card--high::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: var(--pri-high); }
.zb-card--link { cursor: pointer; }
.zb-card--link:hover { box-shadow: var(--shadow-hover); }
.zb-card__title { margin: 0 0 var(--sp-2); font: var(--text-body-strong); padding-right: 96px; }
.zb-card__meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); font: var(--text-caption); color: var(--ink-2); }
.zb-card__actions {
  position: absolute; right: var(--sp-1); top: var(--sp-1); display: flex;
  background: var(--surface); border-radius: var(--r-ctl);
  opacity: 0; transition: opacity var(--dur-base) var(--ease);
}
.zb-card:hover .zb-card__actions, .zb-card:focus-within .zb-card__actions { opacity: 1; }
@media (hover: none) { .zb-card__actions { opacity: 1; } }

.zb-col {
  display: flex; flex-direction: column; gap: var(--sp-2);
  padding: var(--sp-2); border-radius: var(--r-card); background: var(--bg-panel);
  max-height: calc(100dvh - 200px); overflow-y: auto;
}
.zb-col__head { display: flex; align-items: center; gap: var(--sp-2); height: 40px; padding: 0 var(--sp-1); font-weight: 500; flex: none; }
.zb-col__count { color: var(--ink-3); font-weight: 400; font-variant-numeric: tabular-nums; }
.zb-col__head .zb-btn--icon { margin-left: auto; }

/* ================= 头像、留言 ================= */
.zb-avatar {
  display: inline-flex; align-items: center; justify-content: center; flex: none; overflow: hidden;
  width: 32px; height: 32px; border-radius: 50%;
  background: var(--avatar-bg); color: var(--on-avatar); font: 500 14px/1 var(--font-sans);
}
.zb-avatar img { width: 100%; height: 100%; object-fit: cover; }
.zb-avatar:has(img) { background: var(--bg-panel); box-shadow: inset 0 0 0 1px var(--line); }
.zb-avatar--20 { width: 20px; height: 20px; font-size: 12px; }
.zb-avatar--24 { width: 24px; height: 24px; font-size: 12px; }
.zb-avatar--40 { width: 40px; height: 40px; font-size: 16px; }
.zb-avatar--64 { width: 64px; height: 64px; font-size: 24px; }

.zb-comment { display: flex; gap: var(--sp-3); }
.zb-comment__body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--sp-1); }
.zb-comment__head { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); }
.zb-comment__name { font-weight: 500; }
.zb-comment__time { font: var(--text-caption); color: var(--ink-3); }

/* ================= 空状态 ================= */
.zb-empty { display: flex; flex-direction: column; align-items: center; text-align: center; padding: var(--sp-6) var(--sp-4); }
.zb-empty__art { width: 200px; max-width: 100%; height: auto; }
.zb-empty__title { margin: var(--sp-2) 0 var(--sp-1); font: var(--text-section); }
.zb-empty__desc { margin: 0 0 var(--sp-4); color: var(--ink-2); }
.zb-empty--compact { flex-direction: row; justify-content: center; gap: var(--sp-2); padding: var(--sp-4); color: var(--ink-2); }

/* ================= 反馈与浮层 ================= */
.zb-toasts {
  position: fixed; left: 50%; transform: translateX(-50%);
  top: calc(var(--sp-5) + env(safe-area-inset-top, 0px));
  z-index: var(--z-toast); display: flex; flex-direction: column; align-items: center; gap: var(--sp-2);
  width: max-content; max-width: calc(100vw - var(--sp-4) * 2); pointer-events: none;
}
@media (max-width: 767px) { .zb-toasts { top: calc(var(--sp-3) + env(safe-area-inset-top, 0px)); } }
.zb-toast {
  display: inline-flex; align-items: center; gap: var(--sp-2);
  min-height: 40px; max-width: 480px; padding: var(--sp-2) var(--sp-4);
  border-radius: var(--r-ctl); background: var(--toast-bg); color: var(--toast-text);
  font: var(--text-body); pointer-events: auto;
}
.zb-toast .zb-icon { color: var(--toast-accent); }
.zb-toast__action { padding: 0; border: 0; background: none; color: var(--toast-accent); font: var(--text-body-strong); cursor: pointer; }

.zb-banner {
  display: flex; align-items: center; gap: var(--sp-2);
  min-height: 40px; padding: var(--sp-2) var(--sp-4); border-radius: var(--r-ctl);
  border: 1px solid var(--orange-line); background: var(--orange-soft); color: var(--orange-ink);
}
.zb-banner--danger { border-color: var(--danger-line); background: var(--danger-soft); color: var(--danger); }

.zb-tooltip {
  display: inline-block; max-width: 280px; padding: var(--sp-1) var(--sp-2);
  border-radius: var(--r-sm); background: var(--toast-bg); color: var(--toast-text); font: var(--text-caption);
}
/* 纯 CSS 提示：<button data-tip="编辑" aria-label="编辑">。400ms 后出现 */
[data-tip] { position: relative; }
[data-tip]::before {
  content: attr(data-tip); position: absolute; left: 50%; bottom: calc(100% + var(--sp-2));
  transform: translateX(-50%); z-index: var(--z-tooltip);
  padding: var(--sp-1) var(--sp-2); border-radius: var(--r-sm);
  background: var(--toast-bg); color: var(--toast-text); font: var(--text-caption); white-space: nowrap;
  opacity: 0; pointer-events: none; transition: opacity var(--dur-fast) var(--ease) 0s;
}
[data-tip]:hover::before, [data-tip]:focus-visible::before { opacity: 1; transition-delay: 400ms; }
[data-tip-pos="bottom"]::before { bottom: auto; top: calc(100% + var(--sp-2)); }

/* 弹窗：用原生 <dialog class="zb-dialog">，showModal() 自带焦点困住和 Esc 关闭 */
.zb-dialog {
  width: calc(100% - var(--sp-4) * 2); max-width: 480px; max-height: calc(100dvh - var(--sp-8) * 2);
  padding: var(--sp-5); border: 1px solid var(--line); border-radius: var(--r-modal);
  background: var(--surface); color: var(--ink); box-shadow: var(--shadow-modal);
}
.zb-dialog::backdrop { background: var(--overlay); }
.zb-dialog--confirm { max-width: 400px; }
.zb-dialog--lg { max-width: 640px; }
.zb-dialog--xl { max-width: 880px; }
.zb-dialog__title { margin: 0 0 var(--sp-2); font: var(--text-section); }
.zb-dialog__desc { margin: 0; color: var(--ink-2); }
.zb-dialog__body { margin-top: var(--sp-4); }
.zb-dialog__footer {
  display: flex; justify-content: flex-end; gap: var(--sp-2);
  margin-top: var(--sp-5); padding-top: var(--sp-4); border-top: 1px solid var(--line);
}
@media (max-width: 767px) {
  .zb-dialog:not(.zb-dialog--confirm) {
    width: 100%; max-width: none; height: 100dvh; max-height: none; margin: 0;
    border-radius: 0; border: 0; padding: var(--sp-4) var(--sp-4) 0;
    display: flex; flex-direction: column;
  }
  .zb-dialog:not(.zb-dialog--confirm)[open] { display: flex; }
  .zb-dialog:not(.zb-dialog--confirm) .zb-dialog__body { flex: 1; overflow-y: auto; }
  .zb-dialog:not(.zb-dialog--confirm) .zb-dialog__footer {
    position: sticky; bottom: 0; background: var(--surface);
    padding-bottom: calc(var(--sp-4) + env(safe-area-inset-bottom, 0px));
  }
}

/* 抽屉：<dialog class="zb-drawer zb-drawer--left|right"> */
.zb-drawer {
  position: fixed; inset: 0 auto 0 0; margin: 0; width: var(--drawer-w); max-width: calc(100vw - var(--sp-8));
  height: 100dvh; max-height: none; padding: 0; border: 0;
  background: var(--surface); color: var(--ink); box-shadow: var(--shadow-modal);
}
.zb-drawer--right { inset: 0 0 0 auto; width: 400px; }
.zb-drawer::backdrop { background: var(--overlay); }
.zb-drawer__head { display: flex; align-items: center; gap: var(--sp-2); height: var(--topbar-h); padding: 0 var(--sp-4); border-bottom: 1px solid var(--line); }
.zb-drawer__body { padding: var(--sp-4); overflow-y: auto; }

/* 菜单与下拉 */
.zb-menu {
  display: flex; flex-direction: column; gap: 2px; min-width: 160px; max-height: 360px; overflow-y: auto;
  padding: var(--sp-1); border: 1px solid var(--line); border-radius: var(--r-ctl);
  background: var(--surface); box-shadow: var(--shadow-pop); z-index: var(--z-dropdown);
}
.zb-menu__search { height: var(--h-ctl-sm); margin-bottom: var(--sp-1); }
.zb-menu__item {
  display: flex; align-items: center; gap: var(--sp-2); min-height: 32px; padding: 0 var(--sp-3);
  border: 0; border-radius: var(--r-xs); background: none; color: var(--ink);
  font: var(--text-small); text-align: left; cursor: pointer;
}
.zb-menu__item:hover { background: var(--hover-bg); }
.zb-menu__item[aria-selected="true"], .zb-menu__item.is-active { color: var(--brand); font-weight: 500; }
.zb-menu__item[aria-selected="true"]::after { content: ''; margin-left: auto; width: 8px; height: 4px; border: solid currentColor; border-width: 0 0 1.5px 1.5px; transform: rotate(-45deg) translateY(-2px); }
.zb-menu__item:disabled { color: var(--ink-disabled); cursor: not-allowed; }
.zb-menu__empty { padding: var(--sp-2) var(--sp-3); font: var(--text-caption); color: var(--ink-3); }
.zb-popover { padding: var(--sp-3); border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface); box-shadow: var(--shadow-pop); width: 320px; max-width: calc(100vw - var(--sp-4) * 2); }

/* ================= 导航：侧栏树、模块栏、底部标签栏 ================= */
.zb-tree { display: flex; flex-direction: column; gap: 2px; }
.zb-tree__group + .zb-tree__group { margin-top: var(--sp-4); }
.zb-tree__item {
  position: relative; display: flex; align-items: center; gap: var(--sp-2);
  height: 36px; padding: 0 var(--sp-3); border-radius: var(--r-ctl);
  color: var(--ink-2); font: var(--text-body); text-decoration: none; cursor: pointer;
}
.zb-tree__item:hover { background: var(--hover-tint); color: var(--ink); text-decoration: none; }
.zb-tree__item--l1 { color: var(--ink); font-weight: 500; }
.zb-tree__item--l2 { padding-left: var(--sp-7); }
.zb-tree__item[aria-current="page"], .zb-tree__item.is-selected { background: var(--green-soft); color: var(--brand); font-weight: 500; }
.zb-tree__item[aria-current="page"]::before, .zb-tree__item.is-selected::before {
  content: ''; position: absolute; left: 0; top: var(--sp-2); bottom: var(--sp-2); width: 3px; border-radius: 2px; background: var(--brand);
}
.zb-tree__count { margin-left: auto; font: var(--text-caption); color: var(--ink-3); font-variant-numeric: tabular-nums; }

.zb-rail {
  display: flex; flex-direction: column; gap: 2px;
  width: var(--rail-w); padding: var(--sp-4) var(--sp-3);
  background: var(--bg-panel); border-right: 1px solid var(--line);
}
.zb-rail__brand {
  display: flex; align-items: center; min-height: 56px; padding: 0 var(--sp-1) var(--sp-3);
  border: 0; background: none; cursor: pointer;
}
.zb-rail__brand img { width: 100%; max-width: 176px; height: auto; }
.zb-rail__brand .zb-rail__mark { display: none; height: 36px; width: auto; }
.zb-rail__item {
  position: relative; display: flex; align-items: center; gap: var(--sp-2);
  width: 100%; height: 40px; padding: 0 var(--sp-3);
  border: 0; border-radius: var(--r-ctl); background: none;
  color: var(--ink-2); font: var(--text-body); text-align: left; text-decoration: none; cursor: pointer;
}
.zb-rail__item .zb-icon { width: 20px; height: 20px; }
.zb-rail__item:hover { background: var(--hover-bg); color: var(--ink); text-decoration: none; }
.zb-rail__item[aria-current="page"] { background: var(--green-soft); color: var(--brand); font-weight: 500; }
.zb-rail__label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.zb-rail__count {
  margin-left: auto; min-width: 18px; height: 18px; padding: 0 var(--sp-1); border-radius: var(--r-pill);
  background: var(--orange-soft); color: var(--orange-ink); box-shadow: inset 0 0 0 1px var(--orange-line);
  font: 500 12px/18px var(--font-sans); text-align: center;
}
.zb-rail--mini { width: var(--rail-w-mini); align-items: center; }
.zb-rail--mini .zb-rail__brand img:not(.zb-rail__mark) { display: none; }
.zb-rail--mini .zb-rail__brand .zb-rail__mark { display: block; }
.zb-rail--mini .zb-rail__item { width: 44px; justify-content: center; padding: 0; }
.zb-rail--mini .zb-rail__label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
.zb-rail--mini .zb-rail__count {
  position: absolute; top: var(--sp-2); right: var(--sp-2); min-width: 8px; width: 8px; height: 8px; padding: 0;
  font-size: 0; background: var(--orange); box-shadow: none;
}

.zb-tabbar {
  display: none; position: fixed; left: 0; right: 0; bottom: 0; z-index: var(--z-sticky);
  padding: 0 env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px);
  background: var(--surface); border-top: 1px solid var(--line);
}
.zb-tabbar__item {
  position: relative; flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--sp-1);
  height: 56px; min-width: 44px; border: 0; background: none;
  color: var(--ink-2); font: var(--text-caption); text-decoration: none; cursor: pointer;
}
.zb-tabbar__item .zb-icon { width: 20px; height: 20px; }
.zb-tabbar__item:hover { text-decoration: none; color: var(--ink); }
.zb-tabbar__item[aria-current="page"] { color: var(--brand); font-weight: 500; }
.zb-tabbar__dot { position: absolute; top: var(--sp-2); left: calc(50% + 6px); width: 8px; height: 8px; border-radius: 50%; background: var(--orange); }

/* ================= 页头与筛选 ================= */
.zb-pagehead { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--sp-3) var(--sp-4); }
.zb-pagehead__title { margin: 0; display: flex; align-items: center; gap: var(--sp-2); font: var(--text-title); color: var(--brand-deep); }
.zb-pagehead__sub { margin-top: var(--sp-1); font: var(--text-caption); color: var(--ink-2); }
.zb-pagehead__actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); }
.zb-updated { font: var(--text-caption); color: var(--ink-2); font-variant-numeric: tabular-nums; }
@media (max-width: 767px) {
  .zb-pagehead__actions { width: 100%; }
  .zb-pagehead__actions > .zb-btn:not(.zb-btn--icon) { flex: 1; }
}
.zb-filters { display: flex; flex-direction: column; gap: var(--sp-2); }
.zb-filters__row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2) var(--sp-3); }
.zb-filters__group { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); }
.zb-search { width: 100%; min-width: 200px; max-width: 280px; }
@media (max-width: 767px) { .zb-search { max-width: none; } }

/* ================= 列表与记录 ================= */
.zb-list { display: flex; flex-direction: column; gap: var(--sp-2); }
.zb-row {
  display: flex; align-items: center; gap: var(--sp-3); min-width: 0;
  padding: var(--sp-3) var(--sp-4); border: 1px solid var(--line); border-radius: var(--r-card);
  background: var(--surface); color: var(--ink); text-decoration: none; cursor: pointer;
}
.zb-row:hover { background: var(--hover-bg); text-decoration: none; color: var(--ink); }
.zb-row[aria-current="true"], .zb-row.is-selected { background: var(--green-soft); border-color: var(--green-line); }
.zb-row__icon {
  display: inline-flex; align-items: center; justify-content: center; flex: none;
  width: 24px; height: 24px; border-radius: var(--r-sm); background: var(--bg-panel); color: var(--ink-2);
}
.zb-row__main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.zb-row__title { display: flex; align-items: center; gap: var(--sp-2); min-width: 0; font: var(--text-body-strong); }
.zb-row__sub { font: var(--text-small); color: var(--ink-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.zb-row__count { flex: none; font: var(--text-caption); color: var(--ink-3); }
.zb-row__time { flex: none; font: var(--text-caption); color: var(--ink-2); font-variant-numeric: tabular-nums; }

/* 运行状态文字（不需要底色时） */
.zb-run--active { color: var(--brand); font-weight: 500; }
.zb-run--attention { color: var(--orange-ink); font-weight: 500; }
.zb-run--error { color: var(--danger); font-weight: 500; }
.zb-run--ended { color: var(--ink-2); font-weight: 500; }

.zb-pager { display: flex; align-items: center; justify-content: center; gap: var(--sp-3); font: var(--text-caption); color: var(--ink-2); }

/* ================= 统计卡、面板、表格 ================= */
.zb-stat { min-width: 0; padding: var(--sp-4); border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface); }
.zb-stat__label, .zb-stat__note { display: block; font: var(--text-caption); color: var(--ink-2); }
.zb-stat__value {
  display: block; margin-top: var(--sp-1); font: var(--text-number); color: var(--brand-deep);
  font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.zb-stat__approx { margin-left: var(--sp-2); font: var(--text-caption); color: var(--ink-2); }
.zb-stat--link { cursor: pointer; transition: box-shadow var(--dur-base) var(--ease); }
.zb-stat--link:hover { box-shadow: var(--shadow-hover); }

.zb-panel { min-width: 0; padding: var(--sp-4); border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface); }
.zb-panel__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-2) var(--sp-3); margin-bottom: var(--sp-3); }
.zb-panel__title { margin: 0; font: var(--text-section); color: var(--ink); }
.zb-panel__hint { font: var(--text-caption); color: var(--ink-2); }

.zb-table-wrap { overflow-x: auto; }
.zb-table { width: 100%; border-collapse: collapse; font: var(--text-small); }
.zb-table th {
  padding: var(--sp-2) var(--sp-3); text-align: left; white-space: nowrap;
  font: 500 12px/18px var(--font-sans); color: var(--ink-2); border-bottom: 1px solid var(--line);
}
.zb-table td { padding: var(--sp-2) var(--sp-3); border-bottom: 1px solid var(--line); vertical-align: top; }
.zb-table tbody tr:last-child td { border-bottom: 0; }
.zb-table tbody tr:hover td { background: var(--hover-bg); }
.zb-table .is-num { text-align: right; font-variant-numeric: tabular-nums; }
.zb-table .is-name { max-width: 280px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.zb-table th[aria-sort] { color: var(--ink); }
.zb-share { display: flex; align-items: center; gap: var(--sp-2); font: var(--text-caption); color: var(--ink-2); }
.zb-share__bar { flex: 1; min-width: 48px; height: 8px; border-radius: var(--r-pill); background: var(--bg-panel); overflow: hidden; }
.zb-share__bar i { display: block; height: 100%; background: var(--green-line); }

/* ================= 加载、错误、冲突 ================= */
.zb-skel { display: block; height: 12px; border-radius: var(--r-sm); background: linear-gradient(90deg, var(--bg-panel), var(--surface), var(--bg-panel)); background-size: 200% 100%; }
.zb-skel--stat { height: 24px; }
@media (prefers-reduced-motion: no-preference) { .zb-skel { animation: zb-shimmer 1.2s ease-in-out infinite; } }
@keyframes zb-shimmer { 0% { background-position: 100% 0; } 100% { background-position: -100% 0; } }

.zb-error-card {
  display: flex; flex-direction: column; align-items: flex-start; gap: var(--sp-2);
  padding: var(--sp-4); border: 1px solid var(--danger-line); border-radius: var(--r-card); background: var(--surface);
}
.zb-error-card__title { font: var(--text-body-strong); color: var(--danger); }
.zb-error-card__desc { font: var(--text-small); color: var(--ink-2); }
.zb-conflict {
  margin: 0; padding: var(--sp-2) var(--sp-3); border: 1px solid var(--danger-line); border-radius: var(--r-ctl);
  background: var(--danger-soft); color: var(--danger); font: var(--text-caption);
}

/* ================= 对话：消息、审批卡、输入区 ================= */
.zb-msgs { display: flex; flex-direction: column; }
.zb-msg { display: flex; align-items: flex-start; gap: var(--sp-2); max-width: 80%; }
.zb-msg + .zb-msg { margin-top: var(--sp-5); }
.zb-msg + .zb-msg--cont { margin-top: var(--sp-2); }
.zb-msg--cont .zb-msg__avatar { visibility: hidden; height: 0; }
.zb-msg--cont .zb-msg__name { display: none; }
.zb-msg__body { min-width: 0; display: flex; flex-direction: column; gap: var(--sp-1); }
.zb-msg__name { display: flex; align-items: center; gap: var(--sp-2); font: var(--text-small); font-weight: 500; color: var(--brand); }
.zb-msg__text { font: var(--text-body); overflow-wrap: anywhere; }
.zb-msg__text p + p { margin-top: var(--sp-2); }
.zb-msg--me { align-self: flex-end; flex-direction: row-reverse; }
.zb-msg--me .zb-msg__body { align-items: flex-end; }
.zb-msg--me .zb-msg__text { padding: var(--sp-2) var(--sp-3); border-radius: var(--r-ctl); background: var(--bg-panel); }
.zb-msgs--panel .zb-msg { max-width: 92%; }
@media (max-width: 767px) { .zb-msg + .zb-msg { margin-top: var(--sp-4); } }
.zb-msg-divider { margin: var(--sp-6) 0; text-align: center; font: var(--text-caption); color: var(--ink-3); }
.zb-thinking { padding: var(--sp-2) var(--sp-3); border: 1px solid var(--line); border-radius: var(--r-ctl); background: var(--bg-panel); font: var(--text-caption); color: var(--ink-2); }

.zb-approval {
  display: flex; flex-direction: column; gap: var(--sp-2); padding: var(--sp-2) var(--sp-3);
  border: 1px solid var(--orange-line); border-radius: var(--r-ctl); background: var(--orange-soft); color: var(--orange-ink);
  font: var(--text-small);
}
.zb-approval__title { font: var(--text-body-strong); }

.zb-composer__box { display: flex; align-items: flex-end; gap: var(--sp-2); }
.zb-composer__input { flex: 1; max-height: calc(22px * 8 + var(--sp-2) * 2 + 2px); overflow-y: auto; resize: none; }
.zb-composer__note { font: var(--text-caption); color: var(--ink-3); }

/* ================= 主题切换（跟随系统 / 浅色 / 深色） ================= */
.zb-theme-switch .zb-seg__item { gap: var(--sp-1); }

/* ===== layout.css ===== */
/* 张张设计规范 · 页面布局。数值对应规范“产品族 › 页面布局”和“基础 › 布局栅格”。
   断点：窄 <768，中 768–1199，宽 ≥1200（1440 以上内容最大 1600）。只用 sp 刻度。 */

.adm-root {
  --page-x: var(--sp-4);       /* 页面左右边距 16 / 24 / 32 */
  --page-top: var(--sp-4);     /* 内容区上边距 16 / 24 / 32 */
  --page-bottom: var(--sp-7);  /* 内容区下边距 32 / 48 / 48 */
  --section-gap: var(--sp-4);  /* 区块之间 16 / 24 / 24 */
  --head-gap: var(--sp-3);     /* 页头 → 筛选区 12 / 16 / 16 */
}
@media (min-width: 768px) {
  .adm-root { --page-x: var(--sp-6); --page-top: var(--sp-6); --page-bottom: var(--sp-8); --section-gap: var(--sp-6); --head-gap: var(--sp-4); }
}
@media (min-width: 1200px) {
  .adm-root { --page-x: var(--sp-7); --page-top: var(--sp-7); }
}

/* 通用容器：左右边距 + 安全区 + 最大宽度 */
.zb-container {
  width: 100%; max-width: calc(var(--content-max) + var(--page-x) * 2); margin: 0 auto;
  padding-left: max(var(--page-x), env(safe-area-inset-left, 0px));
  padding-right: max(var(--page-x), env(safe-area-inset-right, 0px));
}

/* 栅格：窄 4 列 / 中 8 列 / 宽 12 列。子元素用 style="--md:4;--lg:4" 指定跨几列，窄屏一律满宽 */
.zb-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--sp-3); }
.zb-grid > * { grid-column: 1 / -1; }
@media (min-width: 768px) {
  .zb-grid { grid-template-columns: repeat(8, minmax(0, 1fr)); gap: var(--sp-4); }
  .zb-grid > * { grid-column: span var(--md, 8); }
}
@media (min-width: 1200px) {
  .zb-grid { grid-template-columns: repeat(12, minmax(0, 1fr)); gap: var(--sp-6); }
  .zb-grid > * { grid-column: span var(--lg, 12); }
}

/* ======================= 工作台型 ======================= */
/* 结构：<div class="zb-app"> 顶栏 .zb-topbar + 侧栏 .zb-sidebar + 内容 .zb-main </div> */
.zb-app {
  min-height: 100dvh; display: grid;
  grid-template-columns: var(--sidebar-w) minmax(0, 1fr);
  grid-template-rows: var(--topbar-h) 1fr;
  grid-template-areas: "top top" "side main";
}
.zb-topbar {
  grid-area: top; position: sticky; top: 0; z-index: var(--z-sticky);
  display: flex; align-items: center; gap: var(--sp-3);
  height: var(--topbar-h);
  padding: 0 max(var(--page-x), env(safe-area-inset-right, 0px)) 0 max(var(--page-x), env(safe-area-inset-left, 0px));
  background: var(--bg-page); border-bottom: 1px solid var(--line);
}
.zb-topbar__brand { display: flex; align-items: center; gap: var(--sp-2); font: var(--text-body-strong); color: var(--ink); text-decoration: none; }
.zb-topbar__brand img { height: 28px; width: auto; }
.zb-topbar__menu { display: none; }
.zb-sidebar {
  grid-area: side; position: sticky; top: var(--topbar-h);
  height: calc(100dvh - var(--topbar-h)); overflow-y: auto;
  padding: var(--sp-3); border-right: 1px solid var(--line); background: var(--bg-page);
}
.zb-main { grid-area: main; min-width: 0; padding: var(--page-top) var(--page-x) var(--page-bottom); }
.zb-main__inner { max-width: var(--content-max); margin: 0 auto; display: flex; flex-direction: column; gap: var(--section-gap); }
.zb-head { display: flex; flex-direction: column; gap: var(--head-gap); }   /* 页头 + 筛选区 */
.zb-head--sticky {
  position: sticky; top: var(--topbar-h); z-index: var(--z-sticky);
  margin: calc(var(--page-top) * -1) calc(var(--page-x) * -1) 0;
  padding: var(--page-top) var(--page-x) var(--sp-3);
  background: var(--bg-page);
}
@media (max-width: 1199px) {
  .zb-app { grid-template-columns: minmax(0, 1fr); grid-template-areas: "top" "main"; }
  .zb-sidebar { display: none; }
  .zb-topbar__menu { display: inline-flex; }
}

/* 多模块外壳：<div class="zb-app zb-app--modules"> .zb-rail + .zb-main + .zb-tabbar </div>，没有顶栏 */
.zb-app--modules { grid-template-columns: auto minmax(0, 1fr); grid-template-rows: 1fr; grid-template-areas: "rail main"; }
.zb-app--modules > .zb-rail { grid-area: rail; position: sticky; top: 0; height: 100dvh; overflow-y: auto; }
.zb-app--modules .zb-head--sticky { top: 0; }
@media (min-width: 768px) and (max-width: 1199px) {
  /* 中屏自动收起为 68px 图标栏，规则同 .zb-rail--mini */
  .zb-app--modules > .zb-rail { width: var(--rail-w-mini); align-items: center; }
  .zb-app--modules > .zb-rail .zb-rail__brand img:not(.zb-rail__mark) { display: none; }
  .zb-app--modules > .zb-rail .zb-rail__brand .zb-rail__mark { display: block; }
  .zb-app--modules > .zb-rail .zb-rail__item { width: 44px; justify-content: center; padding: 0; }
  .zb-app--modules > .zb-rail .zb-rail__label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  .zb-app--modules > .zb-rail .zb-rail__count {
    position: absolute; top: var(--sp-2); right: var(--sp-2); min-width: 8px; width: 8px; height: 8px; padding: 0;
    font-size: 0; background: var(--orange); box-shadow: none;
  }
}
@media (max-width: 767px) {
  /* 窄屏改为底部标签栏 56 + 安全区 */
  .zb-app--modules { grid-template-columns: minmax(0, 1fr); grid-template-areas: "main"; }
  .zb-app--modules > .zb-rail { display: none; }
  .zb-app--modules > .zb-tabbar { display: flex; }
  .zb-app--modules > .zb-main { padding-bottom: calc(56px + env(safe-area-inset-bottom, 0px) + var(--sp-4)); }
}

/* 看板：列宽 280，列间 16（窄屏 12，横向滚动并按列吸附） */
.zb-board { display: flex; align-items: flex-start; gap: var(--sp-4); overflow-x: auto; padding-bottom: var(--sp-2); }
.zb-board > .zb-col { flex: 0 0 var(--col-w); }
@media (max-width: 767px) {
  .zb-board {
    gap: var(--sp-3); scroll-snap-type: x mandatory;
    margin-inline: calc(var(--page-x) * -1); padding-inline: var(--page-x); scroll-padding-inline: var(--page-x);
  }
  .zb-board > .zb-col { scroll-snap-align: start; }
}

/* 统计卡：3 列 / 窄屏 1 列，间距 12 */
.zb-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--sp-3); }
@media (max-width: 767px) { .zb-stats { grid-template-columns: minmax(0, 1fr); } }

/* 面板组：同类面板之间 12 */
.zb-panels { display: grid; gap: var(--sp-3); }
@media (min-width: 1200px) { .zb-panels--2 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }

/* 详情页：宽屏主栏 + 右栏 320，栏间 24；以下单列 */
.zb-detail { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: var(--sp-6); align-items: start; }
.zb-detail__main, .zb-detail__aside { display: flex; flex-direction: column; gap: var(--section-gap); min-width: 0; }
@media (max-width: 1199px) { .zb-detail { grid-template-columns: minmax(0, 1fr); gap: var(--section-gap); } }

/* 列表 + 详情面板：按容器宽度判断，≥900 并排（列表收窄 180），否则上下堆叠，面板高 60vh */
.zb-split { container-type: inline-size; }
.zb-split__inner { display: flex; flex-direction: column; gap: var(--sp-4); }
.zb-split__panel { display: none; min-width: 0; border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface); }
.zb-split.is-open .zb-split__panel { display: flex; flex-direction: column; height: 60vh; }
@container (min-width: 900px) {
  .zb-split.is-open .zb-split__inner { flex-direction: row; align-items: stretch; }
  .zb-split.is-open .zb-split__list { flex: 0 0 180px; min-width: 0; }
  .zb-split.is-open .zb-split__list .zb-row__sub,
  .zb-split.is-open .zb-split__list .zb-row__time,
  .zb-split.is-open .zb-split__list .zb-row__count { display: none; }
  .zb-split.is-open .zb-split__panel { flex: 1; height: auto; min-height: 60vh; }
}

/* ======================= 展示型 ======================= */
/* 结构：<div class="zb-show"> .zb-show__nav + .zb-show__main（.zb-hero + .zb-section…） + .zb-show__footer </div> */
.zb-show { --page-x: var(--sp-4); --show-gap: var(--sp-8); min-height: 100dvh; display: flex; flex-direction: column; }
@media (min-width: 768px) { .zb-show { --page-x: var(--sp-7); --show-gap: var(--sp-9); } }
.zb-show__wrap {
  width: 100%; max-width: calc(var(--read-max) + var(--page-x) * 2); margin: 0 auto;
  padding-left: max(var(--page-x), env(safe-area-inset-left, 0px));
  padding-right: max(var(--page-x), env(safe-area-inset-right, 0px));
}
.zb-show__nav { position: sticky; top: 0; z-index: var(--z-sticky); background: var(--bg-page); border-bottom: 1px solid var(--line); }
.zb-show__nav .zb-show__wrap { display: flex; align-items: center; gap: var(--sp-4); height: var(--topbar-h); }
.zb-show__nav img { height: 28px; width: auto; }
.zb-show__links { display: flex; align-items: center; gap: var(--sp-6); margin-left: auto; }
.zb-show__links a { color: var(--ink-2); }
.zb-show__links a:hover { color: var(--ink); }
@media (max-width: 767px) { .zb-show__links { display: none; } }
.zb-show__main { flex: 1; display: flex; flex-direction: column; gap: var(--show-gap); padding-bottom: var(--show-gap); }

.zb-hero { display: flex; flex-direction: column; align-items: flex-start; padding-top: var(--sp-8); }
.zb-hero__title { font: var(--text-display); color: var(--brand-deep); }
.zb-hero__lead { margin-top: var(--sp-3); max-width: var(--measure); font: var(--text-lead); color: var(--ink-2); }
.zb-hero__actions { display: flex; flex-wrap: wrap; gap: var(--sp-2); margin-top: var(--sp-5); }
.zb-hero__art { width: 240px; max-width: 100%; height: auto; margin-top: var(--sp-6); }
@media (min-width: 768px) {
  .zb-hero { padding-top: var(--sp-9); }
  .zb-hero__title { font: var(--text-hero); }
  .zb-hero__lead { margin-top: var(--sp-4); }
  .zb-hero__actions { margin-top: var(--sp-6); }
  .zb-hero--split { display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: var(--sp-6); align-items: center; }
  .zb-hero--split .zb-hero__art { grid-column: 2; grid-row: 1 / span 3; margin-top: 0; width: 320px; }
}
@media (min-width: 1200px) { .zb-hero { padding-top: var(--sp-10); } }

.zb-section { display: flex; flex-direction: column; gap: var(--sp-4); }
.zb-section__title { font: var(--text-display); color: var(--ink); }
.zb-section__desc { max-width: var(--measure); font: var(--text-lead); color: var(--ink-2); margin-top: calc(var(--sp-2) - var(--sp-4)); }
@media (min-width: 768px) { .zb-section { gap: var(--sp-6); } .zb-section__desc { margin-top: calc(var(--sp-2) - var(--sp-6)); } }
@media (min-width: 1200px) { .zb-show__main > .zb-section--chapter { margin-top: calc(var(--sp-10) - var(--show-gap)); } }

.zb-cards { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--sp-4); }
.zb-cards > .zb-card { padding: var(--sp-5); display: flex; flex-direction: column; gap: var(--sp-2); }
@media (min-width: 768px) { .zb-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--sp-6); } .zb-cards > .zb-card { padding: var(--sp-6); } }
@media (min-width: 1200px) { .zb-cards { grid-template-columns: repeat(3, minmax(0, 1fr)); } }

.zb-prose { max-width: var(--measure); font: var(--text-lead); color: var(--ink); }
.zb-prose > * + * { margin-top: var(--sp-4); }

.zb-show__footer {
  padding-top: var(--sp-7); padding-bottom: calc(var(--sp-7) + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid var(--line); font: var(--text-caption); color: var(--ink-3);
}
@media (min-width: 768px) { .zb-show__footer { padding-top: var(--sp-8); padding-bottom: var(--sp-8); } }

/* ======================= 工具型 ======================= */
/* 结构：<div class="zb-tool"> .zb-topbar（可选）+ .zb-tool__main（.zb-tool__head + .zb-form + .zb-tool__result） </div> */
.zb-tool { min-height: 100dvh; display: flex; flex-direction: column; }
.zb-tool > .zb-topbar { --page-x: var(--sp-4); }
.zb-tool__main {
  width: 100%; max-width: calc(var(--tool-max) + var(--sp-6) * 2); margin: 0 auto;
  padding: var(--sp-5) var(--sp-4) var(--sp-7);
  display: flex; flex-direction: column; gap: var(--sp-5);
}
.zb-tool__head { display: flex; flex-direction: column; gap: var(--sp-2); }
.zb-tool__title { font: var(--text-title); color: var(--brand-deep); }
.zb-tool__desc { color: var(--ink-2); }
.zb-tool__result { margin-top: calc(var(--sp-6) - var(--sp-5)); }
@media (min-width: 768px) {
  .zb-tool > .zb-topbar { --page-x: var(--sp-6); }
  .zb-tool__main { padding: var(--sp-7) var(--sp-6) var(--sp-8); gap: var(--sp-6); }
  .zb-tool__result { margin-top: calc(var(--sp-7) - var(--sp-6)); }
}

/* 表单布局（工具型、弹窗、设置页通用）：字段间 20，分组间 32，组标题 → 字段 12 */
.zb-form { display: flex; flex-direction: column; gap: var(--sp-5); }
.zb-form__group { display: flex; flex-direction: column; gap: var(--sp-5); }
.zb-form__group + .zb-form__group { margin-top: calc(var(--sp-7) - var(--sp-5)); }
.zb-form__group-title { font: var(--text-section); margin-bottom: calc(var(--sp-3) - var(--sp-5)); }
.zb-form__row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--sp-4); }
.zb-form__actions { display: flex; flex-wrap: wrap; gap: var(--sp-2); margin-top: calc(var(--sp-6) - var(--sp-5)); }
@media (max-width: 767px) {
  .zb-form__row { grid-template-columns: minmax(0, 1fr); gap: var(--sp-5); }
  /* 工具型窄屏：主按钮固定在底部操作栏，44 满宽，栏内上下 12、左右 16，加安全区 */
  .zb-tool .zb-form__actions {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: var(--z-sticky); margin: 0; flex-wrap: nowrap;
    padding: var(--sp-3) max(var(--sp-4), env(safe-area-inset-right, 0px)) calc(var(--sp-3) + env(safe-area-inset-bottom, 0px)) max(var(--sp-4), env(safe-area-inset-left, 0px));
    background: var(--surface); border-top: 1px solid var(--line);
  }
  .zb-tool .zb-form__actions .zb-btn { flex: 1; height: var(--h-ctl-touch); }
  .zb-tool .zb-tool__main { padding-bottom: calc(var(--h-ctl-touch) + var(--sp-3) * 2 + env(safe-area-inset-bottom, 0px) + var(--sp-4)); }
}

/* ======================= 对话型 ======================= */
/* 结构：<div class="zb-chat"> .zb-chat__top + .zb-chat__scroll > .zb-chat__col + .zb-chat__composer > .zb-chat__col </div> */
.zb-chat { --page-x: var(--sp-4); height: 100dvh; display: flex; flex-direction: column; }
.zb-chat__top {
  flex: none; display: flex; align-items: center; gap: var(--sp-2); height: var(--topbar-h);
  padding: 0 max(var(--page-x), env(safe-area-inset-right, 0px)) 0 max(var(--page-x), env(safe-area-inset-left, 0px));
  background: var(--bg-page); border-bottom: 1px solid var(--line);
}
.zb-chat__top-name { font: var(--text-body-strong); }
.zb-chat__scroll { flex: 1; overflow-y: auto; }
.zb-chat__col { width: 100%; max-width: calc(var(--chat-max) + var(--page-x) * 2); margin: 0 auto; padding-inline: var(--page-x); }
.zb-chat__scroll > .zb-chat__col { padding-block: var(--sp-4); }
.zb-chat__composer {
  flex: none; background: var(--bg-page); border-top: 1px solid var(--line);
  padding-top: var(--sp-2); padding-bottom: calc(var(--sp-2) + env(safe-area-inset-bottom, 0px));
}
.zb-chat .zb-msg__avatar { width: 24px; height: 24px; font-size: 12px; }
@media (min-width: 768px) {
  .zb-chat { --page-x: var(--sp-6); }
  .zb-chat__scroll > .zb-chat__col { padding-block: var(--sp-6); }
  .zb-chat__composer { padding-top: var(--sp-3); padding-bottom: var(--sp-6); }
  .zb-chat .zb-msg__avatar { width: 32px; height: 32px; font-size: 14px; }
}
`;
