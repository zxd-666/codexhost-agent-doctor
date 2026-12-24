export default String.raw`
:host {
  display: block;
  height: 100%;
  min-width: 0;
  width: 100%;
  overflow: auto;
  color-scheme: light;
  container-type: inline-size;
}
.adm-root {
  min-height: 100%;
  color-scheme: light;
  font-variant-numeric: tabular-nums;
}
.adm-main {
  max-width: calc(640px + 2 * var(--sp-6));
  margin: auto;
  padding: var(--sp-7) var(--sp-6) var(--sp-8);
  display: grid;
  gap: var(--sp-4);
  grid-template-columns: minmax(0, 1fr);
}
.adm-head,
.adm-row {
  display: flex;
  justify-content: space-between;
  gap: var(--sp-3);
  align-items: center;
}
.adm-head h1 {
  font: var(--text-title);
  margin: 0 0 var(--sp-1);
}
.adm-muted,
.adm-sub {
  color: var(--ink-2);
  font: var(--text-caption);
}
.adm-counts,
.adm-list {
  background: var(--surface);
  border-radius: var(--r-card);
  border: 1px solid var(--line);
}
.adm-counts {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  padding: var(--sp-1);
  gap: var(--sp-1);
}
.adm-stat,
.adm-row {
  border: 0;
  background: none;
  color: var(--ink);
  text-align: left;
}
.adm-stat {
  display: grid;
  justify-items: center;
  gap: var(--sp-1);
  padding: var(--sp-3) 0;
  border-radius: var(--r-ctl);
  font: var(--text-small);
}
.adm-stat strong {
  font: var(--text-number);
}
.adm-stat:hover,
.adm-row:hover {
  background: var(--hover-bg);
}
.adm-stat[aria-pressed="true"] {
  background: var(--green-soft);
  color: var(--brand-deep);
  box-shadow: inset 0 0 0 1px var(--brand);
}
.adm-stat:active,
.adm-row:active {
  background: var(--press-bg);
}
.adm-controls {
  display: grid;
  grid-template-columns: 1.3fr repeat(3, minmax(0, 1fr));
  gap: var(--sp-2);
}
.adm-controls > * {
  min-width: 0;
  width: 100%;
  font: var(--text-small);
  text-overflow: ellipsis;
}
.adm-row {
  width: 100%;
  padding: var(--sp-3) var(--sp-4);
  border-bottom: 1px solid var(--line);
}
.adm-row:first-child {
  border-radius: var(--r-card) var(--r-card) 0 0;
}
.adm-row:last-child {
  border-bottom: 0;
  border-radius: 0 0 var(--r-card) var(--r-card);
}
.adm-description,
.adm-right {
  display: grid;
  gap: var(--sp-1);
  min-width: 0;
}
.adm-description {
  flex: 1;
}
.adm-description b {
  font: var(--text-body-strong);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
  white-space: normal;
}
.adm-sub {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.adm-right {
  justify-items: end;
  max-width: 48%;
}
.adm-state {
  font: var(--text-small);
  color: var(--ink-2);
  text-align: right;
}
.adm-state[data-group="issues"],
.adm-notice {
  color: var(--danger);
}
.adm-state[data-group="waiting"] {
  color: var(--orange-ink);
  background: var(--orange-soft);
  padding: 0 var(--sp-2);
  border-radius: var(--r-pill);
}
.adm-state[data-group="running"] {
  color: var(--brand);
  background: var(--green-soft);
  padding: 0 var(--sp-2);
  border-radius: var(--r-pill);
}
.adm-notice {
  font: var(--text-small);
}
.adm-empty {
  display: grid;
  gap: var(--sp-4);
  justify-items: center;
  padding: var(--sp-8) var(--sp-4);
  text-align: center;
  color: var(--ink-2);
}
.adm-more {
  display: flex;
  margin: var(--sp-2) auto;
}
.adm-main .zb-btn--secondary {
  border-color: var(--control-border);
}
@media (max-width: 900px) {
  .adm-head {padding-left:var(--sp-8)}
}
@container (max-width:600px) {
  .adm-main {
    padding: var(--sp-4);
    padding-bottom: calc(var(--sp-6) + env(safe-area-inset-bottom));
    gap: var(--sp-3);
  }
  .adm-controls {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .adm-controls input {
    grid-column: 1/-1;
  }
  .adm-row {
    padding: var(--sp-3);
    gap: var(--sp-2);
  }
  .adm-right .adm-sub {
    white-space: normal;
    text-align: right;
    max-width: 132px;
  }
  .adm-controls .zb-select {
    padding-left: var(--sp-2);
    padding-right: var(--sp-5);
    background-position: right var(--sp-1) center;
  }
  .adm-stat {
    font: var(--text-caption);
  }
  .adm-head .zb-btn,
  .adm-controls > *,
  .adm-main .zb-btn {
    min-height: var(--h-ctl-touch);
  }
}
@media (pointer: coarse) {
  .adm-main .zb-btn,
  .adm-controls > * {
    min-height: var(--h-ctl-touch);
  }
}
@media (prefers-reduced-motion: reduce) {
  .adm-main * {
    transition: none;
  }
}
`;
