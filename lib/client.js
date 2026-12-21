window.__ModuleLoader__.load({ id: "dsh-teams-x", factory: (require) => {
var module = { exports: {} }; var exports = module.exports;
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// .lib-staging/client/index.js
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);
var import_jsx_runtime13 = require("react/jsx-runtime");

// .lib-staging/client/ActivityPanel.js
var import_jsx_runtime9 = require("react/jsx-runtime");
var import_react7 = require("react");
var import_react_dom2 = require("react-dom");

// teamsx-css:/Volumes/DataDisk/DSH/dsh-teams-x/src/client/ActivityPanel.module.css
var css = '._5ww-rW_panel,._5ww-rW_panelWindow,._5ww-rW_panelSheet,._5ww-rW_badgeFab{font-size:var(--tx-fs-sm);--tx-text-1:var(--dsw-alias-label-primary,#e6e8ec);--tx-text-2:var(--dsw-alias-label-secondary,#a8adb4);--tx-text-3:var(--dsw-alias-label-tertiary,#7d828a);--tx-text-on-accent:var(--dsw-alias-label-primary-foreground,#0f1115);--tx-surface:transparent;--tx-surface-hover:var(--dsw-alias-interactive-bg-hover,#7f7f7f14);--tx-hairline:var(--dsw-alias-border-l2,#3c3c3d);--tx-accent:var(--dsw-alias-state-business-primary,#679efe);--tx-ok:var(--dsw-alias-state-success-primary,#22c55e);--tx-warn:var(--dsw-alias-state-warn-primary,#f59e0b);--tx-bad:var(--dsw-alias-state-error-primary,#f25a5a);--tx-mate-0:#4cc2f5;--tx-mate-1:#34d2b2;--tx-mate-2:#a78bfa;--tx-mate-3:#f472b6;--tx-mate-4:#e8b34b;--tx-mate-5:#7c8cff;--tx-viz-track:var(--dsw-alias-border-l3,#7f7f7f40);--tx-viz-edge:color-mix(in srgb, var(--dsw-alias-label-tertiary,#7d828a) 60%, transparent);--tx-fs-2xs:max(10px, calc(var(--dsh-content-font-size-secondary,13px) - 3px));--tx-fs-xs:max(11px, calc(var(--dsh-content-font-size-secondary,13px) - 2px));--tx-fs-sm:var(--dsh-content-font-size-secondary,13px);--tx-fs-lg:var(--dsh-content-font-size,14px);--tx-sp-1:2px;--tx-sp-2:4px;--tx-sp-3:6px;--tx-sp-4:8px;--tx-sp-5:12px;--tx-sp-6:16px;--tx-r-container:12px;--tx-r-inner:8px;--tx-r-ctl:6px;--tx-r-tag:4px;--tx-r-sm:var(--tx-r-tag);--tx-r-md:var(--tx-r-ctl);--tx-r-lg:var(--tx-r-container);--tx-ease-out:cubic-bezier(.23, 1, .32, 1);--tx-ease-inout:cubic-bezier(.77, 0, .175, 1);--tx-dur-press:.12s;--tx-dur-ctl:.16s;--tx-dur-ui:.18s;--tx-dur-viz:.3s;--tx-mono:var(--ds-font-family-code,ui-monospace, "SF Mono", "JetBrains Mono", monospace)}._5ww-rW_panel{flex-direction:column;width:100%;min-width:0;display:flex;position:relative}._5ww-rW_panelTab{width:100%;max-width:760px;height:100%;min-height:0;padding:var(--tx-sp-4) var(--tx-sp-6) var(--tx-sp-6);box-sizing:border-box;overscroll-behavior:contain;margin-inline:auto;overflow-y:auto}._5ww-rW_badgeFab{border-radius:var(--tx-r-ctl);width:26px;height:26px;color:var(--tx-text-2);cursor:pointer;transition:background-color var(--tx-dur-ctl) var(--tx-ease-out), color var(--tx-dur-ctl) var(--tx-ease-out), transform var(--tx-dur-press) var(--tx-ease-out);background:0 0;border:none;justify-content:center;align-items:center;display:inline-flex;position:relative}._5ww-rW_badgeFab:hover{background:var(--tx-surface-hover);color:var(--tx-text-1)}._5ww-rW_badgeFab:active{transform:scale(.97)}._5ww-rW_badgeFab svg{flex-shrink:0}._5ww-rW_badgeFab[data-expanded]{background:var(--tx-surface-hover);color:var(--tx-text-1)}._5ww-rW_badgeFabBusy{corner-shape:round;background:var(--tx-accent);border-radius:999px;width:6px;height:6px;position:absolute;top:-1px;right:-1px}._5ww-rW_badgeFab[data-busy]{animation:_5ww-rW_teamsx-badge-breath 1.6s var(--tx-ease-inout) infinite}._5ww-rW_badgeFab[data-expanded][data-busy]{background:color-mix(in srgb, var(--tx-accent) 14%, transparent);border-color:color-mix(in srgb, var(--tx-accent) 45%, transparent);color:var(--tx-accent);animation:none}._5ww-rW_panelWindow{z-index:60;width:560px;max-width:calc(100vw - 16px);max-height:min(78vh,720px);padding:var(--tx-sp-5);border:1px solid var(--tx-hairline);border-radius:var(--tx-r-container);background:var(--dsw-alias-bg-base,#1c1d21);transform-origin:0 0;animation:_5ww-rW_teamsx-window-in var(--tx-dur-ui) var(--tx-ease-out) both;position:fixed;overflow-y:auto;box-shadow:0 12px 32px #00000052}@keyframes _5ww-rW_teamsx-window-in{0%{opacity:0;transform:scale(.97)translateY(-4px)}to{opacity:1;transform:scale(1)translateY(0)}}._5ww-rW_panelSheet{z-index:60;max-height:78dvh;padding:var(--tx-sp-5) var(--tx-sp-4) calc(env(safe-area-inset-bottom,0px) + var(--tx-sp-5));border:none;border-top:1px solid var(--tx-hairline);border-radius:var(--tx-r-container) var(--tx-r-container) 0 0;background:var(--dsw-alias-bg-base,#1c1d21);animation:_5ww-rW_teamsx-sheet-up .24s var(--tx-ease-out) both;position:fixed;bottom:0;left:0;right:0;overflow-y:auto}@keyframes _5ww-rW_teamsx-sheet-up{0%{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}._5ww-rW_panelHeader{justify-content:space-between;align-items:center;gap:var(--tx-sp-3);padding:0 0 var(--tx-sp-3);border-bottom:1px solid var(--tx-hairline);font-size:var(--tx-fs-sm);display:flex}._5ww-rW_panelTitle{font-size:var(--tx-fs-sm);letter-spacing:-.01em;color:var(--tx-text-1);align-items:center;gap:6px;margin:0;font-weight:600;display:inline-flex}._5ww-rW_panelActions{align-items:center;gap:var(--tx-sp-2);display:inline-flex}._5ww-rW_modeToggle{border:1px solid var(--tx-hairline);border-radius:var(--tx-r-ctl);background:0 0;padding:2px;display:inline-flex}._5ww-rW_modeOption{color:var(--tx-text-3);font-size:var(--tx-fs-2xs);border-radius:var(--tx-r-tag);cursor:pointer;transition:background-color var(--tx-dur-ctl) var(--tx-ease-out), color var(--tx-dur-ctl) var(--tx-ease-out);background:0 0;border:none;padding:2px 8px}._5ww-rW_modeOption:hover{color:var(--tx-text-1)}._5ww-rW_modeActive{background:var(--tx-surface-hover);color:var(--tx-text-1)}._5ww-rW_refreshButton{border-radius:var(--tx-r-tag);width:22px;height:22px;color:var(--tx-text-3);cursor:pointer;transition:background-color var(--tx-dur-ctl) var(--tx-ease-out), color var(--tx-dur-ctl) var(--tx-ease-out);background:0 0;border:none;justify-content:center;align-items:center;display:inline-flex}._5ww-rW_refreshButton:hover{background:var(--tx-surface-hover);color:var(--tx-text-1)}._5ww-rW_emptyState{align-items:center;gap:var(--tx-sp-3);padding:var(--tx-sp-6) var(--tx-sp-4);color:var(--tx-text-3);font-size:var(--tx-fs-sm);flex-direction:column;display:flex}._5ww-rW_emptyLogo{opacity:.4}._5ww-rW_panelEmpty{font-size:var(--tx-fs-xs);text-align:center;max-width:30ch;margin:0}._5ww-rW_errorBox{justify-content:space-between;align-items:center;gap:var(--tx-sp-3);padding:var(--tx-sp-3) var(--tx-sp-4);border:1px solid color-mix(in srgb, var(--tx-bad) 35%, transparent);border-radius:var(--tx-r-inner);background:color-mix(in srgb, var(--tx-bad) 10%, transparent);margin-top:var(--tx-sp-3);display:flex}._5ww-rW_panelError{font-size:var(--tx-fs-xs);color:var(--tx-bad);margin:0}._5ww-rW_retryButton{border:1px solid var(--tx-hairline);border-radius:var(--tx-r-tag);color:var(--tx-text-2);font-size:var(--tx-fs-2xs);cursor:pointer;transition:background-color var(--tx-dur-ctl) var(--tx-ease-out);background:0 0;flex-shrink:0;padding:3px 10px}._5ww-rW_retryButton:hover{background:var(--tx-surface-hover);color:var(--tx-text-1)}._5ww-rW_staleNote{justify-content:space-between;align-items:center;gap:var(--tx-sp-3);margin-top:var(--tx-sp-3);padding:var(--tx-sp-1) var(--tx-sp-2);border-radius:var(--tx-r-tag);border:1px dashed var(--tx-viz-track);color:var(--tx-text-3);font-size:var(--tx-fs-2xs);display:flex}._5ww-rW_staleRetry{color:var(--tx-accent);font-size:var(--tx-fs-2xs);cursor:pointer;background:0 0;border:none;flex-shrink:0;padding:0}._5ww-rW_staleRetry:hover{text-decoration:underline}._5ww-rW_teamList{flex-direction:column;flex-shrink:0;gap:12px;display:flex}._5ww-rW_teamCard{gap:var(--tx-sp-3);padding:var(--tx-sp-4) 0 var(--tx-sp-5);font-size:var(--tx-fs-sm);flex-direction:column;display:flex}._5ww-rW_teamCard+._5ww-rW_teamCard{border-top:1px solid var(--tx-viz-track)}._5ww-rW_teamCard[data-halted]{opacity:.62}._5ww-rW_teamHeader{align-items:flex-start;gap:var(--tx-sp-3);display:flex}._5ww-rW_teamLogo{color:var(--tx-accent);flex-shrink:0;margin-top:1px}._5ww-rW_teamTitleBlock{flex:1;min-width:0}._5ww-rW_teamName{font-size:var(--tx-fs-lg);letter-spacing:-.01em;color:var(--tx-text-1);-webkit-line-clamp:2;word-break:break-word;-webkit-box-orient:vertical;margin:0;font-weight:600;line-height:1.25;display:-webkit-box;overflow:hidden}._5ww-rW_teamGoal{font-size:var(--tx-fs-xs);color:var(--tx-text-2);-webkit-line-clamp:2;-webkit-box-orient:vertical;margin:2px 0 0;line-height:1.45;display:-webkit-box;overflow:hidden}._5ww-rW_phaseTag{font-size:var(--tx-fs-2xs);corner-shape:round;border:1px solid color-mix(in srgb, var(--tx-accent) 45%, transparent);color:var(--tx-accent);font-variant-numeric:tabular-nums;border-radius:999px;flex-shrink:0;align-items:center;padding:0 8px;line-height:18px;display:inline-flex}._5ww-rW_phaseTag[data-phase=staged]{border-color:color-mix(in srgb, var(--tx-warn) 45%, transparent);color:var(--tx-warn)}._5ww-rW_teamNote{font-size:var(--tx-fs-2xs);color:var(--tx-text-3);flex-shrink:0;align-self:center}._5ww-rW_teamNote[data-halted]{color:var(--tx-warn)}._5ww-rW_stopButton{border:1px solid var(--tx-hairline);border-radius:var(--tx-r-ctl);color:var(--tx-text-3);font-size:var(--tx-fs-2xs);cursor:pointer;transition:color var(--tx-dur-ctl) var(--tx-ease-out), border-color var(--tx-dur-ctl) var(--tx-ease-out);background:0 0;flex-shrink:0;padding:3px 9px}._5ww-rW_stopButton:hover{color:var(--tx-bad);border-color:color-mix(in srgb, var(--tx-bad) 40%, transparent)}._5ww-rW_headStats{align-items:center;gap:var(--tx-sp-5);padding:0 var(--tx-sp-1);flex-wrap:wrap;display:flex}._5ww-rW_headStat{align-items:center;gap:7px;min-width:0;display:inline-flex}._5ww-rW_headStatIcon{color:var(--tx-text-3);display:inline-flex}._5ww-rW_sl{flex-direction:column;min-width:0;line-height:1.2;display:inline-flex}._5ww-rW_sl b{font-family:var(--tx-mono);font-variant-numeric:tabular-nums;font-size:var(--tx-fs-sm);color:var(--tx-text-1);white-space:nowrap;font-weight:600}._5ww-rW_sl i{color:var(--tx-text-3);letter-spacing:.05em;white-space:nowrap;font-size:10px;font-style:normal}._5ww-rW_headRing{flex:none;width:32px;height:32px;display:inline-flex;position:relative}._5ww-rW_headRing[data-mini]{width:26px;height:26px}._5ww-rW_headRingValue{font-family:var(--tx-mono);font-variant-numeric:tabular-nums;color:var(--tx-text-1);place-items:center;font-size:8.5px;font-weight:700;display:grid;position:absolute;inset:0}._5ww-rW_ringSvg{flex-shrink:0;display:block}._5ww-rW_ringSeg{fill:none;transition:stroke-dasharray var(--tx-dur-viz) var(--tx-ease-out), stroke var(--tx-dur-ctl) var(--tx-ease-out)}._5ww-rW_tokviz{flex-direction:column;flex:none;gap:3px;width:46px;display:inline-flex}._5ww-rW_tokviz i{background:var(--tx-viz-track);border-radius:2px;height:4px;display:block;overflow:hidden}._5ww-rW_tokviz i b{background:var(--tx-accent);border-radius:2px;height:100%;display:block}._5ww-rW_tokviz i[data-out] b{background:var(--tx-viz-edge)}._5ww-rW_stopConfirmBox{border:1px solid color-mix(in srgb, var(--tx-bad) 35%, transparent);border-radius:var(--tx-r-inner);background:color-mix(in srgb, var(--tx-bad) 8%, transparent);padding:var(--tx-sp-3) var(--tx-sp-4)}._5ww-rW_stopConfirmBox p{margin:0 0 var(--tx-sp-2);font-size:var(--tx-fs-xs);color:var(--tx-text-2)}._5ww-rW_stopError{margin:0 0 var(--tx-sp-2);font-size:var(--tx-fs-2xs);color:var(--tx-bad)}._5ww-rW_stopActions{justify-content:flex-end;gap:var(--tx-sp-2);display:flex}._5ww-rW_stopCancel,._5ww-rW_stopConfirm{border-radius:var(--tx-r-tag);font-size:var(--tx-fs-xs);cursor:pointer;padding:3px 10px}._5ww-rW_stopCancel{border:1px solid var(--tx-hairline);color:var(--tx-text-2);background:0 0}._5ww-rW_stopConfirm{background:var(--tx-bad);color:var(--tx-text-on-accent);border:none}._5ww-rW_segbar{min-width:0}._5ww-rW_segtrack{background:var(--tx-viz-track);border-radius:4px;height:8px;display:flex;overflow:hidden}._5ww-rW_segtrack i{height:100%;display:block}._5ww-rW_segtrack i+i{box-shadow:-1px 0 0 var(--dsw-alias-bg-base,#1c1d21)}._5ww-rW_segtrack i[data-seg=done]{background:var(--tx-ok)}._5ww-rW_segtrack i[data-seg=running]{background:var(--tx-accent)}._5ww-rW_segtrack i[data-seg=failed]{background:var(--tx-bad)}._5ww-rW_segtrack i[data-seg=blocked]{background:repeating-linear-gradient(135deg, var(--tx-warn) 0 5px, color-mix(in srgb, var(--tx-warn) 55%, transparent) 5px 10px)}._5ww-rW_seglegend{gap:var(--tx-sp-3) var(--tx-sp-4);margin-top:var(--tx-sp-2);font-size:var(--tx-fs-2xs);color:var(--tx-text-2);flex-wrap:wrap;display:flex}._5ww-rW_seglegend ._5ww-rW_lg{align-items:center;gap:5px;display:inline-flex}._5ww-rW_seglegend ._5ww-rW_sw{background:var(--tx-viz-track);border-radius:3px;flex:none;width:9px;height:9px}._5ww-rW_seglegend ._5ww-rW_sw[data-seg=done]{background:var(--tx-ok)}._5ww-rW_seglegend ._5ww-rW_sw[data-seg=running]{background:var(--tx-accent)}._5ww-rW_seglegend ._5ww-rW_sw[data-seg=failed]{background:var(--tx-bad)}._5ww-rW_seglegend ._5ww-rW_sw[data-seg=blocked]{background:var(--tx-warn)}._5ww-rW_seglegend b{font-family:var(--tx-mono);font-variant-numeric:tabular-nums;color:var(--tx-text-1)}._5ww-rW_nowLabel{align-items:center;gap:var(--tx-sp-4);letter-spacing:.06em;color:var(--tx-text-3);font-size:11px;display:flex}._5ww-rW_nowLabel:after{content:"";background:var(--tx-viz-track);flex:1;height:1px}._5ww-rW_nowbar{gap:var(--tx-sp-2);scrollbar-width:none;padding-bottom:2px;display:flex;overflow-x:auto}._5ww-rW_nowbar::-webkit-scrollbar{display:none}._5ww-rW_nowitem{corner-shape:round;background:var(--tx-surface-hover);border:1px solid var(--tx-viz-track);font-size:var(--tx-fs-xs);color:var(--tx-text-2);cursor:pointer;max-width:260px;transition:border-color var(--tx-dur-ctl) var(--tx-ease-out), background-color var(--tx-dur-ctl) var(--tx-ease-out);border-radius:999px;flex:none;align-items:center;gap:7px;padding:4px 11px 4px 5px;display:inline-flex}._5ww-rW_nowitem:hover{border-color:var(--tx-accent)}._5ww-rW_nowitem[data-active]{border-color:var(--tx-accent);background:color-mix(in srgb, var(--tx-accent) 10%, transparent)}._5ww-rW_nowName{color:var(--tx-ink,var(--tx-text-1));flex:none;font-weight:600}._5ww-rW_nowTaskId{font-family:var(--tx-mono);font-variant-numeric:tabular-nums;color:var(--tx-text-1);flex:none;font-weight:600}._5ww-rW_nowText{white-space:nowrap;text-overflow:ellipsis;min-width:0;overflow:hidden}._5ww-rW_nowDot{corner-shape:round;background:var(--tx-accent);border-radius:999px;flex:none;width:7px;height:7px;animation:1.8s ease-in-out infinite _5ww-rW_teamsx-now-pulse}@keyframes _5ww-rW_teamsx-now-pulse{0%,to{opacity:1}50%{opacity:.35}}._5ww-rW_memberStrip{gap:var(--tx-sp-2);flex-wrap:wrap;display:flex}._5ww-rW_memberChip{border:1px solid var(--tx-viz-track);corner-shape:round;min-width:0;transition:background-color var(--tx-dur-ctl) var(--tx-ease-out), border-color var(--tx-dur-ctl) var(--tx-ease-out);background:0 0;border-radius:999px;align-items:center;gap:5px;padding:2px 9px 2px 3px;display:inline-flex;position:relative}._5ww-rW_memberChip:hover{background:var(--tx-surface-hover);border-color:var(--tx-hairline)}._5ww-rW_memberChipInfo{cursor:pointer;border-radius:var(--tx-r-tag);background:0 0;border:none;flex:none;padding:0;display:inline-flex}._5ww-rW_memberChipIcon{border-radius:var(--tx-r-tag);width:18px;height:18px;color:var(--tx-ink,var(--tx-accent));background:color-mix(in srgb, var(--tx-ink,var(--tx-accent)) 12%, transparent);flex:none;justify-content:center;align-items:center;display:inline-flex}._5ww-rW_memberChip[data-activity=working] ._5ww-rW_memberChipName:after{content:"";corner-shape:round;background:var(--tx-accent);vertical-align:1px;border-radius:999px;width:5px;height:5px;margin-left:4px;display:inline-block}._5ww-rW_memberChipName{font-size:var(--tx-fs-2xs);color:var(--tx-text-2);text-overflow:ellipsis;white-space:nowrap;background:0 0;border:none;min-width:0;max-width:96px;padding:0;font-family:inherit;overflow:hidden}button._5ww-rW_memberChipName{cursor:pointer;transition:color var(--tx-dur-ctl) var(--tx-ease-out)}button._5ww-rW_memberChipName:hover{color:var(--tx-accent)}._5ww-rW_memberContextTag{font-family:var(--tx-mono);border-radius:var(--tx-r-tag);border:1px solid var(--tx-hairline);color:var(--tx-text-3);flex:none;padding:1px 4px;font-size:9px;line-height:1.2}._5ww-rW_memberChipUnread{background:var(--tx-bad);color:var(--tx-text-on-accent);corner-shape:round;min-width:14px;height:14px;font-size:9px;line-height:1;font-family:var(--tx-mono);font-variant-numeric:tabular-nums;z-index:1;border-radius:999px;justify-content:center;align-items:center;padding:0 4px;display:inline-flex;position:absolute;top:-5px;right:-5px}._5ww-rW_memberChipUnread[data-inline]{flex:none;position:static}._5ww-rW_memberChipPop{z-index:20;min-width:172px;padding:var(--tx-sp-2) var(--tx-sp-3);border:1px solid var(--tx-hairline);border-radius:var(--tx-r-inner);background:var(--dsw-alias-bg-base,#1c1d21);font-size:var(--tx-fs-2xs);color:var(--tx-text-2);flex-direction:column;gap:2px;display:none;position:absolute;top:calc(100% + 4px);left:0;box-shadow:0 8px 20px #0000003d}._5ww-rW_memberChipPop:before{content:"";height:5px;position:absolute;top:-5px;left:0;right:0}._5ww-rW_memberChipPop[data-open],._5ww-rW_memberChip:focus-within ._5ww-rW_memberChipPop{display:flex}._5ww-rW_memberChipPause{border:1px solid var(--tx-hairline);border-radius:var(--tx-r-tag);color:var(--tx-text-2);font-size:var(--tx-fs-2xs);cursor:pointer;text-align:left;transition:color var(--tx-dur-ctl) var(--tx-ease-out), border-color var(--tx-dur-ctl) var(--tx-ease-out);background:0 0;margin-top:2px;padding:2px 6px}._5ww-rW_memberChipPause:hover{color:var(--tx-warn);border-color:color-mix(in srgb, var(--tx-warn) 40%, transparent)}._5ww-rW_memberChipPause:disabled{opacity:.5;cursor:default}._5ww-rW_wmbar{gap:var(--tx-sp-1) 3px;flex-wrap:wrap;align-items:center;display:flex}._5ww-rW_wmLabel{letter-spacing:.06em;color:var(--tx-text-3);margin-right:4px;font-size:11px}._5ww-rW_wm{border-radius:var(--tx-r-ctl);border:1px solid var(--tx-viz-track);width:34px;height:22px;font-family:var(--tx-mono);font-variant-numeric:tabular-nums;color:var(--tx-text-2);cursor:pointer;transition:border-color var(--tx-dur-ctl) var(--tx-ease-out), box-shadow var(--tx-dur-ctl) var(--tx-ease-out);background:0 0;flex-direction:column;justify-content:center;align-items:center;gap:1px;font-size:9px;display:inline-flex}._5ww-rW_wm:hover{border-color:var(--tx-accent)}._5ww-rW_wmFill{background:var(--tx-viz-track);border-radius:2px;width:20px;height:3px;overflow:hidden}._5ww-rW_wmFill i{background:var(--tx-text-3);border-radius:2px;height:100%;display:block}._5ww-rW_wm[data-state=done] ._5ww-rW_wmFill i{background:var(--tx-ok)}._5ww-rW_wm[data-state=running] ._5ww-rW_wmFill i{background:var(--tx-accent)}._5ww-rW_wm[data-state=blocked] ._5ww-rW_wmFill i{background:var(--tx-warn)}._5ww-rW_wm[data-state=failed] ._5ww-rW_wmFill i{background:var(--tx-bad)}._5ww-rW_filters{z-index:10;align-items:center;gap:var(--tx-sp-2);padding:var(--tx-sp-2) 0;margin-top:calc(-1 * var(--tx-sp-2));background:color-mix(in srgb, var(--dsw-alias-bg-base,#1c1d21) 92%, transparent);backdrop-filter:blur(6px);border-bottom:1px solid var(--tx-viz-track);display:flex;position:sticky;top:0}._5ww-rW_filterChip{corner-shape:round;background:var(--tx-surface-hover);color:var(--tx-text-2);font-size:var(--tx-fs-xs);cursor:pointer;transition:background-color var(--tx-dur-ctl) var(--tx-ease-out), color var(--tx-dur-ctl) var(--tx-ease-out);border:none;border-radius:999px;padding:2px 11px}._5ww-rW_filterChip:hover{background:var(--tx-hairline);color:var(--tx-text-1)}._5ww-rW_filterChip[aria-pressed=true]{background:color-mix(in srgb, var(--tx-accent) 16%, transparent);color:var(--tx-accent);font-weight:600}._5ww-rW_filterUnread{font-family:var(--tx-mono);font-variant-numeric:tabular-nums;margin-left:4px;font-weight:600}._5ww-rW_filterCount{font-size:var(--tx-fs-2xs);color:var(--tx-text-3);font-family:var(--tx-mono);font-variant-numeric:tabular-nums;flex:none;margin-left:auto}._5ww-rW_stream{padding:var(--tx-sp-1) 2px var(--tx-sp-3) 88px;min-width:0;position:relative}._5ww-rW_stream:before{content:"";background:linear-gradient(to bottom, var(--tx-hairline), var(--tx-viz-track) 60%, transparent);border-radius:1px;width:2px;position:absolute;top:12px;bottom:10px;left:40px}._5ww-rW_streamRow{font-size:var(--tx-fs-sm);min-width:0;padding:7px 0 7px 24px;position:relative}._5ww-rW_streamRow+._5ww-rW_streamRow{border-top:1px dashed color-mix(in srgb, var(--tx-viz-track) 60%, transparent)}._5ww-rW_streamRow:before{content:"";corner-shape:round;background:var(--tx-text-3);border:2px solid var(--tx-text-3);border-radius:999px;width:9px;height:9px;position:absolute;top:14px;left:-52px}._5ww-rW_streamRow[data-kind=task]:before,._5ww-rW_streamRow[data-kind=inbox]:before{background:var(--tx-accent);border-color:var(--tx-accent)}._5ww-rW_streamRow[data-kind=ok]:before{background:var(--tx-ok);border-color:var(--tx-ok)}._5ww-rW_streamRow[data-kind=bad]:before{background:color-mix(in srgb, var(--tx-bad) 30%, transparent);border-color:var(--tx-bad);box-shadow:0 0 0 3px color-mix(in srgb, var(--tx-bad) 14%, transparent)}._5ww-rW_streamRow[data-flight]:before{background:0 0}._5ww-rW_streamRow[data-kind=task][data-flight]:before{box-shadow:0 0 0 3px color-mix(in srgb, var(--tx-accent) 12%, transparent)}._5ww-rW_streamTime{text-align:right;width:36px;font-family:var(--tx-mono);font-variant-numeric:tabular-nums;font-size:var(--tx-fs-2xs);color:var(--tx-text-3);position:absolute;top:10px;left:-86px}._5ww-rW_streamBody{min-width:0}._5ww-rW_streamWho{color:var(--tx-text-2);white-space:nowrap;text-overflow:ellipsis;vertical-align:middle;align-items:center;gap:5px;max-width:110px;font-weight:600;display:inline-flex;overflow:hidden}._5ww-rW_streamWho:before{content:"";corner-shape:round;background:var(--tx-ink,var(--tx-viz-edge));border-radius:999px;flex:none;width:7px;height:7px}._5ww-rW_streamWhoBtn{font:inherit;color:var(--tx-text-2);cursor:pointer;text-overflow:ellipsis;transition:color var(--tx-dur-ctl) var(--tx-ease-out);background:0 0;border:none;padding:0;font-weight:600;overflow:hidden}._5ww-rW_streamWhoBtn:hover{color:var(--tx-accent)}._5ww-rW_streamText{color:var(--tx-text-2)}._5ww-rW_streamText b{color:var(--tx-text-1);font-weight:600}._5ww-rW_streamTaskId{font-family:var(--tx-mono);font-variant-numeric:tabular-nums;color:var(--tx-text-1);margin-left:4px}._5ww-rW_streamDetail{color:var(--tx-text-3);overflow-wrap:anywhere;word-break:break-word;margin-left:6px}._5ww-rW_streamMerge{font-family:var(--tx-mono);color:var(--tx-accent);margin-left:4px}._5ww-rW_streamEmpty{padding:var(--tx-sp-3) 0;font-size:var(--tx-fs-2xs);color:var(--tx-text-3);margin:0}._5ww-rW_daysep{font-size:var(--tx-fs-2xs);color:var(--tx-text-3);align-items:center;gap:10px;margin:10px 0 2px;display:flex}._5ww-rW_daysep:before,._5ww-rW_daysep:after{content:"";background:var(--tx-viz-track);flex:1;height:1px}._5ww-rW_older{text-align:center;width:100%;font-size:var(--tx-fs-2xs);color:var(--tx-text-3);border:1px dashed var(--tx-viz-track);border-radius:var(--tx-r-ctl);background:var(--tx-surface-hover);cursor:pointer;transition:color var(--tx-dur-ctl) var(--tx-ease-out), border-color var(--tx-dur-ctl) var(--tx-ease-out);margin-top:4px;padding:8px;display:block}._5ww-rW_older:hover{color:var(--tx-accent);border-color:var(--tx-accent)}._5ww-rW_skeletonRow{border-radius:var(--tx-r-tag);background:var(--tx-surface-hover);height:10px;display:block}._5ww-rW_tcard{border:1px solid var(--tx-hairline);border-radius:var(--tx-r-inner);background:var(--tx-surface);text-align:left;width:100%;font:inherit;color:inherit;cursor:pointer;transition:box-shadow var(--tx-dur-ctl) var(--tx-ease-out), border-color var(--tx-dur-ctl) var(--tx-ease-out);margin-top:8px;padding:9px 12px;display:block}._5ww-rW_tcard:hover{border-color:var(--tx-accent);box-shadow:0 1px 2px #0000000f,0 8px 24px #00000014}._5ww-rW_tcard[data-state=completed]{background:color-mix(in srgb, var(--tx-ok) 7%, transparent)}._5ww-rW_tcard[data-state=running]{background:color-mix(in srgb, var(--tx-accent) 8%, transparent)}._5ww-rW_tcard[data-state=blocked]{background:color-mix(in srgb, var(--tx-warn) 7%, transparent)}._5ww-rW_tcard[data-state=failed]{background:color-mix(in srgb, var(--tx-bad) 7%, transparent)}._5ww-rW_tcard[data-state=cancelled]{opacity:.55}._5ww-rW_tcTop{align-items:center;gap:var(--tx-sp-2);font-size:var(--tx-fs-2xs);color:var(--tx-text-3);display:flex}._5ww-rW_tcId{font-family:var(--tx-mono);font-variant-numeric:tabular-nums;color:var(--tx-text-2);font-weight:600}._5ww-rW_tcElapsed{font-family:var(--tx-mono);font-variant-numeric:tabular-nums;margin-left:auto}._5ww-rW_tcSubj{-webkit-line-clamp:2;line-clamp:2;font-size:var(--tx-fs-sm);color:var(--tx-text-1);overflow-wrap:anywhere;word-break:break-word;-webkit-box-orient:vertical;margin:3px 0 5px;font-weight:600;display:-webkit-box;overflow:hidden}._5ww-rW_tcFoot{align-items:center;gap:var(--tx-sp-2);font-size:var(--tx-fs-2xs);color:var(--tx-text-2);flex-wrap:wrap;display:flex}._5ww-rW_tcStatus{align-items:center;gap:4px;min-width:0;display:inline-flex}._5ww-rW_tcStatus svg{flex:none}._5ww-rW_tcAssignee{text-overflow:ellipsis;white-space:nowrap;align-items:center;gap:5px;max-width:96px;margin-left:auto;display:inline-flex;overflow:hidden}._5ww-rW_tcAssignee:before{content:"";corner-shape:round;background:var(--tx-ink,var(--tx-viz-edge));border-radius:999px;flex:none;width:6px;height:6px}._5ww-rW_chip{corner-shape:round;background:var(--tx-surface-hover);color:var(--tx-text-2);font-size:9.5px;font-family:var(--tx-mono);font-variant-numeric:tabular-nums;border-radius:999px;flex:none;padding:0 6px;line-height:16px}._5ww-rW_chip[data-verdict=pass]{background:color-mix(in srgb, var(--tx-ok) 14%, transparent);color:var(--tx-ok)}._5ww-rW_chip[data-verdict=needs_revision]{background:color-mix(in srgb, var(--tx-warn) 14%, transparent);color:var(--tx-warn)}._5ww-rW_chip[data-verdict=reject]{background:color-mix(in srgb, var(--tx-bad) 14%, transparent);color:var(--tx-bad)}._5ww-rW_chipRepair,._5ww-rW_chipTaken{corner-shape:round;background:color-mix(in srgb, var(--tx-mate-1) 14%, transparent);color:var(--tx-mate-1);font-size:9.5px;font-family:var(--tx-mono);font-variant-numeric:tabular-nums;border-radius:999px;flex:none;padding:0 6px;line-height:16px}._5ww-rW_trend{align-items:flex-end;gap:2px;height:14px;margin-top:7px;display:flex}._5ww-rW_trend i{background:var(--tx-accent);opacity:.45;border-radius:1px 1px 0 0;width:4px}._5ww-rW_trend i:last-child{opacity:1}._5ww-rW_msg{border-radius:var(--tx-r-tag);border-left:3px solid var(--tx-accent);background:color-mix(in srgb, var(--tx-accent) 8%, transparent);font-size:var(--tx-fs-xs);color:var(--tx-text-2);min-width:0;margin-top:6px;padding:8px 11px;line-height:1.5;display:block}._5ww-rW_msgTag{font-size:var(--tx-fs-2xs);color:var(--tx-text-3);margin-bottom:2px;display:inline-block}._5ww-rW_msgRich{overflow-wrap:anywhere;word-break:break-word;min-width:0;font-size:var(--tx-fs-xs);color:var(--tx-text-2);-webkit-line-clamp:3;line-clamp:3;-webkit-box-orient:vertical;display:-webkit-box;overflow:hidden}._5ww-rW_msgRich p{margin:0}._5ww-rW_msgRich p+p,._5ww-rW_msgRich pre,._5ww-rW_msgRich ul,._5ww-rW_msgRich ol{margin-top:2px}._5ww-rW_msgRich code{font-family:var(--tx-mono);background:color-mix(in srgb, var(--tx-text-3) 14%, transparent);border-radius:var(--tx-r-tag);padding:0 3px}._5ww-rW_msgRich pre{background:color-mix(in srgb, var(--tx-text-3) 10%, transparent);border-radius:var(--tx-r-tag);padding:3px 5px;overflow-x:auto}._5ww-rW_msgRich pre code{background:0 0;padding:0}._5ww-rW_msgRich ul,._5ww-rW_msgRich ol{margin:0;padding-left:14px}._5ww-rW_msgRich strong{color:var(--tx-text-1);font-weight:600}._5ww-rW_taskPop{z-index:70;width:264px;padding:var(--tx-sp-3) var(--tx-sp-4);border:1px solid var(--tx-hairline);border-radius:var(--tx-r-inner);background:var(--dsw-alias-bg-base,#1c1d21);position:fixed;box-shadow:0 2px 6px #00000014,0 16px 40px #00000047}._5ww-rW_taskPop h4{font-size:var(--tx-fs-sm);color:var(--tx-text-1);margin:0 0 2px;line-height:1.35}._5ww-rW_taskPopMeta{font-family:var(--tx-mono);font-variant-numeric:tabular-nums;font-size:var(--tx-fs-2xs);color:var(--tx-text-3);margin-bottom:var(--tx-sp-2)}._5ww-rW_taskPopDesc{margin:0 0 var(--tx-sp-2);font-size:var(--tx-fs-xs);color:var(--tx-text-2);line-height:1.5}._5ww-rW_taskPopRow{gap:var(--tx-sp-3);font-size:var(--tx-fs-2xs);border-top:1px dashed var(--tx-viz-track);color:var(--tx-text-2);min-width:0;padding:3px 0;display:flex}._5ww-rW_taskPopRow>span:last-child{text-overflow:ellipsis;min-width:0;display:block;overflow:hidden}._5ww-rW_taskPopKey{color:var(--tx-text-3);flex:none;width:58px}._5ww-rW_planBar{align-items:center;gap:var(--tx-sp-2) var(--tx-sp-3);padding:var(--tx-sp-3) var(--tx-sp-4);border:1px solid color-mix(in srgb, var(--tx-accent) 30%, transparent);border-radius:var(--tx-r-inner);background:color-mix(in srgb, var(--tx-accent) 8%, transparent);flex-wrap:wrap;display:flex}._5ww-rW_planBarText{font-size:var(--tx-fs-xs);color:var(--tx-text-2);flex:1;min-width:140px;margin:0}._5ww-rW_planError{font-size:var(--tx-fs-2xs);color:var(--tx-bad);width:100%;margin:0}._5ww-rW_planActions{gap:var(--tx-sp-2);flex-wrap:wrap;display:flex}._5ww-rW_planApprove,._5ww-rW_planChat,._5ww-rW_planDiscard,._5ww-rW_planDiscardArm,._5ww-rW_planCancel{border-radius:var(--tx-r-tag);font-size:var(--tx-fs-xs);cursor:pointer;transition:background-color var(--tx-dur-ctl) var(--tx-ease-out), color var(--tx-dur-ctl) var(--tx-ease-out), transform var(--tx-dur-press) var(--tx-ease-out);padding:3px 12px}._5ww-rW_planApprove:active,._5ww-rW_planChat:active,._5ww-rW_planDiscard:active,._5ww-rW_planDiscardArm:active,._5ww-rW_planCancel:active{transform:scale(.97)}._5ww-rW_planApprove{background:var(--tx-accent);color:var(--tx-text-on-accent);border:1px solid #0000}._5ww-rW_planApprove:hover:not(:disabled){background:color-mix(in srgb, var(--tx-accent) 85%, #000)}._5ww-rW_planApprove:disabled{opacity:.45;cursor:default}._5ww-rW_planChat,._5ww-rW_planDiscardArm,._5ww-rW_planCancel{border:1px solid var(--tx-hairline);color:var(--tx-text-2);background:0 0}._5ww-rW_planChat:hover:not(:disabled),._5ww-rW_planDiscardArm:hover:not(:disabled){background:var(--tx-surface-hover);color:var(--tx-text-1)}._5ww-rW_planDiscard{border:1px solid color-mix(in srgb, var(--tx-bad) 40%, transparent);background:color-mix(in srgb, var(--tx-bad) 12%, transparent);color:var(--tx-bad)}._5ww-rW_planEditor{gap:var(--tx-sp-3);border:1px dashed var(--tx-hairline);border-radius:var(--tx-r-inner);padding:var(--tx-sp-3) var(--tx-sp-4);flex-direction:column;display:flex}._5ww-rW_planEditorToggle{color:var(--tx-text-2);font-size:var(--tx-fs-xs);cursor:pointer;text-align:left;transition:color var(--tx-dur-ctl) var(--tx-ease-out);background:0 0;border:none;padding:0}._5ww-rW_planEditorToggle:hover{color:var(--tx-text-1)}._5ww-rW_planEditorSection{gap:var(--tx-sp-2);flex-direction:column;display:flex}._5ww-rW_planEditorHeading{font-size:var(--tx-fs-2xs);color:var(--tx-text-3);margin:0;font-weight:500}._5ww-rW_planEditorRow{gap:var(--tx-sp-2);grid-template-columns:minmax(64px,.8fr) minmax(0,1.4fr) minmax(96px,1fr) auto;align-items:center;display:grid}._5ww-rW_planEditorRow[data-remove]{opacity:.45}._5ww-rW_planEditorInput,._5ww-rW_planEditorSubject,._5ww-rW_planEditorName{border:1px solid var(--tx-hairline);border-radius:var(--tx-r-tag);color:var(--tx-text-1);font-size:var(--tx-fs-xs);background:0 0;min-width:0;padding:3px 7px}._5ww-rW_planEditorInput:focus,._5ww-rW_planEditorSubject:focus,._5ww-rW_planEditorName:focus{border-color:var(--tx-accent);outline:none}._5ww-rW_planEditorTaskId{font-family:var(--tx-mono);font-size:var(--tx-fs-2xs);color:var(--tx-text-3)}._5ww-rW_planEditorRemove{color:var(--tx-text-3);cursor:pointer;font-size:var(--tx-fs-xs);border-radius:var(--tx-r-tag);transition:color var(--tx-dur-ctl) var(--tx-ease-out);background:0 0;border:none;padding:2px 6px}._5ww-rW_planEditorRemove:hover{color:var(--tx-bad)}._5ww-rW_planEditorActions{gap:var(--tx-sp-2);display:flex}._5ww-rW_planEditorAdd{border:1px dashed var(--tx-hairline);border-radius:var(--tx-r-tag);color:var(--tx-text-2);font-size:var(--tx-fs-2xs);cursor:pointer;transition:color var(--tx-dur-ctl) var(--tx-ease-out), border-color var(--tx-dur-ctl) var(--tx-ease-out);background:0 0;padding:3px 10px}._5ww-rW_planEditorAdd:hover{color:var(--tx-text-1);border-color:var(--tx-text-3)}._5ww-rW_planEditorEmpty{font-size:var(--tx-fs-2xs);color:var(--tx-text-3);margin:0}._5ww-rW_tabTitleIcon{vertical-align:-2px;display:inline-flex}._5ww-rW_tabTitleLabel{margin-left:4px}@keyframes _5ww-rW_teamsx-badge-breath{0%,to{color:var(--tx-text-2)}50%{color:var(--tx-accent)}}._5ww-rW_animSpin{animation:.9s linear infinite _5ww-rW_teamsx-spin}@keyframes _5ww-rW_teamsx-spin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){._5ww-rW_badgeFab[data-busy],._5ww-rW_nowDot,._5ww-rW_animSpin{animation:none!important}._5ww-rW_badgeFab[data-busy]{background:color-mix(in srgb, var(--tx-accent) 14%, transparent)!important;border-color:color-mix(in srgb, var(--tx-accent) 45%, transparent)!important;color:var(--tx-accent)!important}._5ww-rW_nowDot{opacity:1!important}._5ww-rW_panelWindow,._5ww-rW_panelSheet{animation:.12s ease-out both _5ww-rW_teamsx-fade-in!important}._5ww-rW_ringSeg{transition:stroke var(--tx-dur-ctl) ease-out!important}._5ww-rW_planApprove:active,._5ww-rW_planChat:active,._5ww-rW_planDiscard:active,._5ww-rW_planDiscardArm:active,._5ww-rW_planCancel:active,._5ww-rW_stopButton:active,._5ww-rW_stopConfirm:active,._5ww-rW_stopCancel:active,._5ww-rW_modeOption:active,._5ww-rW_refreshButton:active,._5ww-rW_badgeFab:active{transform:none!important}}@keyframes _5ww-rW_teamsx-fade-in{0%{opacity:0}to{opacity:1}}@media (width<=520px){._5ww-rW_headStats{gap:var(--tx-sp-4)}._5ww-rW_sl i{display:none}._5ww-rW_stream{padding-left:30px}._5ww-rW_stream:before{left:8px}._5ww-rW_streamRow{padding-left:20px}._5ww-rW_streamRow:before{left:-26px}._5ww-rW_streamTime{text-align:left;vertical-align:middle;width:auto;margin-right:8px;display:inline-block;position:static}._5ww-rW_nowitem{max-width:200px}}._5ww-rW_badgeFab:focus-visible,._5ww-rW_planApprove:focus-visible,._5ww-rW_planChat:focus-visible,._5ww-rW_planDiscard:focus-visible,._5ww-rW_planDiscardArm:focus-visible,._5ww-rW_planCancel:focus-visible,._5ww-rW_stopButton:focus-visible,._5ww-rW_stopConfirm:focus-visible,._5ww-rW_stopCancel:focus-visible,._5ww-rW_modeOption:focus-visible,._5ww-rW_refreshButton:focus-visible,._5ww-rW_retryButton:focus-visible,._5ww-rW_nowitem:focus-visible,._5ww-rW_memberChipInfo:focus-visible,._5ww-rW_memberChipName:focus-visible,._5ww-rW_memberChipPause:focus-visible,._5ww-rW_wm:focus-visible,._5ww-rW_filterChip:focus-visible,._5ww-rW_older:focus-visible,._5ww-rW_tcard:focus-visible,._5ww-rW_streamWhoBtn:focus-visible,._5ww-rW_planEditorToggle:focus-visible,._5ww-rW_planEditorAdd:focus-visible,._5ww-rW_planEditorRemove:focus-visible,._5ww-rW_planEditorInput:focus-visible,._5ww-rW_planEditorSubject:focus-visible,._5ww-rW_planEditorName:focus-visible{outline:2px solid var(--tx-accent);outline-offset:1px}._5ww-rW_v1Card{background:var(--tx-surface);min-width:0;box-shadow:0 0 0 1px var(--tx-hairline), 0 1px 2px color-mix(in srgb, var(--tx-text-1) 4%, transparent), 0 10px 28px -14px color-mix(in srgb, var(--tx-text-1) 14%, transparent);border:1px solid #0000;border-radius:16px;flex-direction:column;flex-shrink:0;display:flex;overflow-x:clip}._5ww-rW_v1Hero{border-bottom:1px solid var(--tx-hairline);flex-direction:column;gap:11px;padding:14px 15px;display:flex}._5ww-rW_v1HeroTop{justify-content:space-between;align-items:center;gap:8px;display:flex}._5ww-rW_v1HeroMeta{align-items:center;gap:7px;min-width:0;display:flex}._5ww-rW_v1PhaseBadge{border-radius:var(--tx-r-tag);white-space:nowrap;background:color-mix(in srgb, var(--tx-accent) 12%, transparent);color:var(--tx-accent);flex-shrink:0;padding:2px 7px;font-size:12px;font-weight:500}._5ww-rW_v1PhaseBadge[data-tone=running]{background:color-mix(in srgb, var(--tx-ok) 12%, transparent);color:var(--tx-ok)}._5ww-rW_v1PhaseBadge[data-tone=staged]{background:color-mix(in srgb, var(--tx-warn) 12%, transparent);color:var(--tx-warn)}._5ww-rW_v1PhaseBadge[data-tone=halted]{background:color-mix(in srgb, var(--tx-bad) 12%, transparent);color:var(--tx-bad)}._5ww-rW_v1PhaseBadge[data-tone=archive]{background:color-mix(in srgb, var(--tx-mate-2) 12%, transparent);color:var(--tx-mate-2)}._5ww-rW_v1Workspace{font-family:var(--tx-mono);color:var(--tx-text-2);text-overflow:ellipsis;white-space:nowrap;font-size:12px;overflow:hidden}._5ww-rW_v1StopWrap{flex-shrink:0;align-items:center;gap:5px;display:inline-flex}._5ww-rW_v1StopBtn{border-radius:var(--tx-r-ctl);background:color-mix(in srgb, var(--tx-bad) 12%, transparent);color:var(--tx-bad);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .15s var(--tx-ease-out), background-color .15s var(--tx-ease-out);border:1px solid #0000;padding:3px 9px;font-size:12px;font-weight:500}._5ww-rW_v1StopBtn:not(:disabled):active{transform:scale(.96)}._5ww-rW_v1HeadingGroup{flex-direction:column;gap:3px;display:flex}._5ww-rW_v1Title{font-size:var(--tx-fs-lg);color:var(--tx-text-1);overflow-wrap:break-word;min-width:0;margin:0;font-weight:600;line-height:1.35}._5ww-rW_v1Desc{color:var(--tx-text-2);margin:0;font-size:12px;line-height:1.48}._5ww-rW_v1Instrument{justify-content:space-between;align-items:flex-end;gap:14px;padding-top:2px;display:flex}._5ww-rW_v1PctBlock{flex-direction:column;flex-shrink:0;gap:2px;display:flex}._5ww-rW_v1PctVal{letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:var(--tx-text-1);font-size:26px;font-weight:600;line-height:1}._5ww-rW_v1PctSub{font-size:12px;font-family:var(--tx-mono);font-variant-numeric:tabular-nums;color:var(--tx-text-2)}._5ww-rW_v1ReadoutGrid{text-align:right;grid-template-columns:repeat(3,minmax(0,auto));gap:14px;display:grid}._5ww-rW_v1ReadoutCol{flex-direction:column;gap:1px;display:flex}._5ww-rW_v1ReadoutVal{font-size:var(--tx-fs-sm);font-variant-numeric:tabular-nums;color:var(--tx-text-1);font-weight:600}._5ww-rW_v1ReadoutLabel{color:var(--tx-text-2);white-space:nowrap;font-size:12px}._5ww-rW_v1SlotBar{align-items:center;gap:5px;display:flex}._5ww-rW_v1SlotSeg{corner-shape:round;background:var(--tx-text-3);opacity:.38;cursor:pointer;-webkit-tap-highlight-color:transparent;height:7px;transition:opacity .15s var(--tx-ease-out), transform .15s var(--tx-ease-out);border:0;border-radius:999px;flex:1 1 0;padding:0}._5ww-rW_v1SlotSeg[data-tone=done]{background:var(--tx-ok)}._5ww-rW_v1SlotSeg[data-tone=running]{background:var(--tx-accent)}._5ww-rW_v1SlotSeg[data-tone=failed]{background:var(--tx-bad)}._5ww-rW_v1SlotSeg[data-tone=blocked]{background:var(--tx-warn)}._5ww-rW_v1SlotSeg[data-selected]{opacity:1}._5ww-rW_v1SlotSeg:not(:disabled):active{transform:scale(.96)}._5ww-rW_v1ProgressTrack{corner-shape:round;background:var(--tx-viz-track);border-radius:999px;width:100%;height:6px;overflow:hidden}._5ww-rW_v1PillRow{flex-wrap:wrap;align-items:center;gap:6px;display:flex}._5ww-rW_v1MemoryPill{corner-shape:round;background:color-mix(in srgb, var(--tx-mate-2) 12%, transparent);color:var(--tx-mate-2);white-space:nowrap;border-radius:999px;align-items:center;gap:5px;padding:2px 9px 2px 7px;font-size:12px;font-weight:500;display:inline-flex}._5ww-rW_v1MemberPill{corner-shape:round;border:1px solid var(--tx-hairline);color:var(--tx-text-1);cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent;transition:transform .15s var(--tx-ease-out), border-color .15s var(--tx-ease-out), background-color .15s var(--tx-ease-out);background:0 0;border-radius:999px;align-items:center;gap:5px;padding:2px 8px;font-size:12px;display:inline-flex}._5ww-rW_v1MemberPill:not(:disabled):active{transform:scale(.96)}._5ww-rW_v1MemberDot{corner-shape:round;background:var(--tx-ink,var(--tx-accent));border-radius:999px;flex-shrink:0;width:6px;height:6px}._5ww-rW_v1CtxTag{font-family:var(--tx-mono);border-radius:var(--tx-r-tag);border:1px solid var(--tx-hairline);background:var(--tx-surface-hover);color:var(--tx-text-2);padding:0 5px;font-size:12px}._5ww-rW_v1ActionZone{border-top:1px solid var(--tx-hairline);flex-direction:column;gap:8px;padding-top:10px;display:flex}._5ww-rW_v1EditorToggle{border-radius:var(--tx-r-ctl);border:1px solid var(--tx-hairline);color:var(--tx-text-2);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .15s var(--tx-ease-out), border-color .15s var(--tx-ease-out), color .15s var(--tx-ease-out);background:0 0;align-self:flex-start;padding:4px 10px;font-size:12px;font-weight:500}._5ww-rW_v1EditorToggle:not(:disabled):active{transform:scale(.96)}._5ww-rW_v1HaltBanner{border-radius:var(--tx-r-inner);background:color-mix(in srgb, var(--tx-bad) 12%, transparent);color:var(--tx-bad);padding:8px 10px;font-size:12px;font-weight:500}._5ww-rW_v1TabWrap{border-bottom:1px solid var(--tx-hairline);padding:10px 15px 8px}._5ww-rW_v1TabBar{background:var(--tx-surface-hover);border:1px solid var(--tx-hairline);border-radius:10px;grid-template-columns:repeat(3,minmax(0,1fr));padding:3px;display:grid;position:relative}._5ww-rW_v1TabThumb{background:var(--dsw-alias-bg-layer-2,var(--tx-surface));width:calc(33.3333% - 2px);box-shadow:0 0 0 1px color-mix(in srgb, var(--tx-hairline) 85%, transparent), 0 1px 2px color-mix(in srgb, var(--tx-text-1) 8%, transparent);transform:translateX(calc(var(--tx-tab-idx,0) * 100%));pointer-events:none;border:1px solid #0000;border-radius:7px;transition:transform .28s cubic-bezier(.2,0,0,1);position:absolute;top:3px;bottom:3px;left:3px}._5ww-rW_v1TabBtn{z-index:1;height:30px;color:var(--tx-text-2);white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:color .15s var(--tx-ease-out), transform .15s var(--tx-ease-out);background:0 0;border:0;border-radius:7px;justify-content:center;align-items:center;gap:5px;padding:0 6px;font-size:12px;font-weight:500;display:inline-flex;position:relative}._5ww-rW_v1TabBtn[aria-selected=true]{color:var(--tx-text-1);font-weight:600}._5ww-rW_v1TabBtn:not(:disabled):active{transform:scale(.96)}._5ww-rW_v1TabCount{font-family:var(--tx-mono);font-variant-numeric:tabular-nums;color:var(--tx-text-3);font-size:12px}._5ww-rW_v1TabBody{flex-direction:column;min-width:0;display:flex}._5ww-rW_v1TimelineWrap{flex-direction:column;gap:8px;padding:10px 15px 14px;display:flex}._5ww-rW_v1DagBox{border-bottom:1px solid var(--tx-hairline);flex-direction:column;gap:6px;padding:10px 15px;display:flex}._5ww-rW_v1DagScroll{overscroll-behavior:contain;width:100%;padding-bottom:2px;overflow-x:auto}._5ww-rW_v1DagSvg{display:block}._5ww-rW_v1DagNode{cursor:pointer}._5ww-rW_v1DagRect{transition:stroke .15s var(--tx-ease-out)}._5ww-rW_v1DagNode:focus-visible ._5ww-rW_v1DagRect{stroke:var(--tx-accent);stroke-width:2px}._5ww-rW_v1DagLegend{color:var(--tx-text-2);flex-wrap:wrap;align-items:center;gap:12px;font-size:12px;display:flex}._5ww-rW_v1DagLegendItem{align-items:center;gap:5px;display:inline-flex}._5ww-rW_v1LegendLine{border-top:1.5px solid var(--tx-viz-edge);width:16px}._5ww-rW_v1LegendLine[data-repair]{border-top:1.5px dashed var(--tx-bad)}._5ww-rW_v1DagHint{color:var(--tx-text-3);margin-left:auto}._5ww-rW_v1DividerList{flex-direction:column;display:flex}._5ww-rW_v1DividerList>*+*{border-top:1px solid var(--tx-hairline)}._5ww-rW_v1TaskRow{cursor:pointer;transition:background-color .15s var(--tx-ease-out), border-color .15s var(--tx-ease-out);border-left:3px solid #0000;flex-direction:column;gap:5px;padding:11px 15px 11px 12px;display:flex}._5ww-rW_v1TaskRow[data-selected]{background:color-mix(in srgb, var(--tx-surface-hover) 72%, transparent);border-left-color:var(--tx-accent)}._5ww-rW_v1TaskRow[data-selected][data-tone=done]{border-left-color:var(--tx-ok)}._5ww-rW_v1TaskRow[data-selected][data-tone=failed]{border-left-color:var(--tx-bad)}._5ww-rW_v1TaskRow[data-selected][data-tone=blocked]{border-left-color:var(--tx-warn)}._5ww-rW_v1TaskTop{justify-content:space-between;align-items:baseline;gap:10px;display:flex}._5ww-rW_v1TaskTitleWrap{align-items:baseline;gap:7px;min-width:0;display:flex}._5ww-rW_v1TaskId{font-family:var(--tx-mono);color:var(--tx-text-2);flex-shrink:0;font-size:12px;font-weight:600}._5ww-rW_v1TaskTitle{font-size:var(--tx-fs-sm);color:var(--tx-text-1);text-overflow:ellipsis;white-space:nowrap;font-weight:500;overflow:hidden}._5ww-rW_v1TaskTok{font-family:var(--tx-mono);font-variant-numeric:tabular-nums;color:var(--tx-text-2);flex-shrink:0;font-size:12px}._5ww-rW_v1TaskMeta{flex-wrap:wrap;align-items:center;gap:10px;font-size:12px;display:flex}._5ww-rW_v1StatusText{color:var(--tx-text-2);font-weight:500}._5ww-rW_v1StatusText[data-tone=done]{color:var(--tx-ok)}._5ww-rW_v1StatusText[data-tone=running]{color:var(--tx-accent)}._5ww-rW_v1StatusText[data-tone=failed]{color:var(--tx-bad)}._5ww-rW_v1StatusText[data-tone=blocked]{color:var(--tx-warn)}._5ww-rW_v1MetaPlain,._5ww-rW_v1DepTag{font-family:var(--tx-mono);color:var(--tx-text-2);font-size:12px}._5ww-rW_v1RepairTag{border-radius:var(--tx-r-tag);background:color-mix(in srgb, var(--tx-bad) 12%, transparent);color:var(--tx-bad);padding:0 6px;font-size:12px;font-weight:500}._5ww-rW_v1TakeoverTag{border-radius:var(--tx-r-tag);background:color-mix(in srgb, var(--tx-mate-1) 12%, transparent);color:var(--tx-mate-1);padding:0 6px;font-size:12px;font-weight:500}._5ww-rW_v1TaskMetric{font-family:var(--tx-mono);font-variant-numeric:tabular-nums;color:var(--tx-text-3);margin-left:auto;font-size:12px}._5ww-rW_v1TaskHeartbeat{color:var(--tx-text-2);font-size:12px;line-height:1.4}._5ww-rW_v1TaskDesc{border-top:1px solid var(--tx-hairline);color:var(--tx-text-1);margin-top:4px;padding-top:8px;font-size:12px;line-height:1.5}._5ww-rW_v1RosterRow{transition:background-color .15s var(--tx-ease-out);flex-direction:column;gap:8px;padding:12px 15px;display:flex}._5ww-rW_v1RosterTop{justify-content:space-between;align-items:flex-start;gap:10px;display:flex}._5ww-rW_v1RosterIdentity{align-items:center;gap:10px;min-width:0;display:flex}._5ww-rW_v1Avatar{border-radius:var(--tx-r-inner);background:color-mix(in srgb, var(--tx-ink,var(--tx-accent)) 14%, transparent);width:32px;height:32px;color:var(--tx-ink,var(--tx-accent));flex-shrink:0;justify-content:center;align-items:center;font-size:13px;font-weight:600;display:flex}._5ww-rW_v1RosterNames{flex-direction:column;gap:3px;min-width:0;display:flex}._5ww-rW_v1RosterNameRow{align-items:center;gap:6px;min-width:0;display:flex}._5ww-rW_v1RosterName{font-size:var(--tx-fs-sm);color:var(--tx-text-1);font-weight:600}._5ww-rW_v1RosterRole{color:var(--tx-text-2);font-size:12px}._5ww-rW_v1UnreadBadge{font-family:var(--tx-mono);corner-shape:round;background:color-mix(in srgb, var(--tx-warn) 18%, transparent);color:var(--tx-warn);border-radius:999px;padding:0 5px;font-size:12px;font-weight:600}._5ww-rW_v1RosterTags{flex-wrap:wrap;align-items:center;gap:7px;display:flex}._5ww-rW_v1StateText{color:var(--tx-text-2);font-size:12px}._5ww-rW_v1StateText[data-tone=ok]{color:var(--tx-ok)}._5ww-rW_v1StateText[data-tone=warn]{color:var(--tx-warn)}._5ww-rW_v1RosterRight{flex-direction:column;flex-shrink:0;align-items:flex-end;gap:1px;display:flex}._5ww-rW_v1RosterTok{font-family:var(--tx-mono);font-variant-numeric:tabular-nums;color:var(--tx-text-1);font-size:12px;font-weight:600}._5ww-rW_v1RosterDone{font-family:var(--tx-mono);font-variant-numeric:tabular-nums;color:var(--tx-text-2);font-size:12px}._5ww-rW_v1RosterProgressRow{justify-content:space-between;align-items:center;gap:10px;display:flex}._5ww-rW_v1RosterTask{color:var(--tx-text-2);text-overflow:ellipsis;white-space:nowrap;min-width:0;font-size:12px;overflow:hidden}._5ww-rW_v1MiniTrack{corner-shape:round;background:var(--tx-viz-track);border-radius:999px;flex-shrink:0;width:72px;height:5px;overflow:hidden}._5ww-rW_v1ProgressMember{background:var(--tx-ink,var(--tx-accent));height:100%}._5ww-rW_v1RosterActions{align-items:center;gap:6px;display:flex}._5ww-rW_v1ActionBtn{border-radius:var(--tx-r-ctl);border:1px solid var(--tx-hairline);color:var(--tx-text-1);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .15s var(--tx-ease-out), border-color .15s var(--tx-ease-out), background-color .15s var(--tx-ease-out);background:0 0;align-items:center;gap:5px;padding:4px 10px 4px 8px;font-size:12px;font-weight:500;display:inline-flex}._5ww-rW_v1ActionBtn:not(:disabled):active{transform:scale(.96)}._5ww-rW_v1ActionBtn:disabled{opacity:.45;cursor:not-allowed}._5ww-rW_v1ModelTag{font-family:var(--tx-mono);color:var(--tx-text-3);text-overflow:ellipsis;white-space:nowrap;max-width:160px;margin-left:auto;font-size:12px;overflow:hidden}@media (hover:hover){._5ww-rW_v1StopBtn:hover:not(:disabled){background:color-mix(in srgb, var(--tx-bad) 20%, transparent)}._5ww-rW_v1MemberPill:hover{border-color:var(--tx-ink,var(--tx-accent));background:var(--tx-surface-hover)}._5ww-rW_v1EditorToggle:hover{color:var(--tx-text-1);border-color:var(--tx-accent)}._5ww-rW_v1SlotSeg:hover{opacity:.85}._5ww-rW_v1DagNode:hover ._5ww-rW_v1DagRect{stroke:var(--tx-accent)}._5ww-rW_v1TaskRow:hover,._5ww-rW_v1RosterRow:hover{background:color-mix(in srgb, var(--tx-surface-hover) 55%, transparent)}._5ww-rW_v1ActionBtn:hover:not(:disabled){border-color:var(--tx-accent);background:var(--tx-surface-hover)}._5ww-rW_v1TabBtn:hover:not([aria-selected=true]){color:var(--tx-text-1)}}._5ww-rW_v1TabBtn:focus-visible,._5ww-rW_v1MemberPill:focus-visible,._5ww-rW_v1StopBtn:focus-visible,._5ww-rW_v1EditorToggle:focus-visible,._5ww-rW_v1ActionBtn:focus-visible,._5ww-rW_v1SlotSeg:focus-visible{outline:2px solid var(--tx-accent);outline-offset:2px}@media (prefers-reduced-motion:reduce){._5ww-rW_v1TabThumb,._5ww-rW_v1TabBtn,._5ww-rW_v1StopBtn,._5ww-rW_v1MemberPill,._5ww-rW_v1EditorToggle,._5ww-rW_v1ActionBtn,._5ww-rW_v1SlotSeg,._5ww-rW_v1TaskRow,._5ww-rW_v1RosterRow,._5ww-rW_v1DagRect{transition:opacity .15s ease-out!important}._5ww-rW_v1TabThumb{transform:translateX(calc(var(--tx-tab-idx,0) * 100%))!important;transition:none!important}._5ww-rW_v1StopBtn:not(:disabled):active,._5ww-rW_v1MemberPill:not(:disabled):active,._5ww-rW_v1EditorToggle:not(:disabled):active,._5ww-rW_v1ActionBtn:not(:disabled):active,._5ww-rW_v1TabBtn:not(:disabled):active,._5ww-rW_v1SlotSeg:not(:disabled):active{transform:none!important}}';
var tagId = "dsh-teams-x/ActivityPanel.module.css";
if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
  const tag = document.createElement("style");
  tag.dataset.plugin = "dsh-teams-x";
  tag.dataset.pluginCss = tagId;
  tag.textContent = css;
  document.head.appendChild(tag);
}
var ActivityPanel_default = { "animSpin": "_5ww-rW_animSpin", "badgeFab": "_5ww-rW_badgeFab", "badgeFabBusy": "_5ww-rW_badgeFabBusy", "chip": "_5ww-rW_chip", "chipRepair": "_5ww-rW_chipRepair", "chipTaken": "_5ww-rW_chipTaken", "daysep": "_5ww-rW_daysep", "emptyLogo": "_5ww-rW_emptyLogo", "emptyState": "_5ww-rW_emptyState", "errorBox": "_5ww-rW_errorBox", "filterChip": "_5ww-rW_filterChip", "filterCount": "_5ww-rW_filterCount", "filterUnread": "_5ww-rW_filterUnread", "filters": "_5ww-rW_filters", "headRing": "_5ww-rW_headRing", "headRingValue": "_5ww-rW_headRingValue", "headStat": "_5ww-rW_headStat", "headStatIcon": "_5ww-rW_headStatIcon", "headStats": "_5ww-rW_headStats", "lg": "_5ww-rW_lg", "memberChip": "_5ww-rW_memberChip", "memberChipIcon": "_5ww-rW_memberChipIcon", "memberChipInfo": "_5ww-rW_memberChipInfo", "memberChipName": "_5ww-rW_memberChipName", "memberChipPause": "_5ww-rW_memberChipPause", "memberChipPop": "_5ww-rW_memberChipPop", "memberChipUnread": "_5ww-rW_memberChipUnread", "memberContextTag": "_5ww-rW_memberContextTag", "memberStrip": "_5ww-rW_memberStrip", "modeActive": "_5ww-rW_modeActive", "modeOption": "_5ww-rW_modeOption", "modeToggle": "_5ww-rW_modeToggle", "msg": "_5ww-rW_msg", "msgRich": "_5ww-rW_msgRich", "msgTag": "_5ww-rW_msgTag", "nowDot": "_5ww-rW_nowDot", "nowLabel": "_5ww-rW_nowLabel", "nowName": "_5ww-rW_nowName", "nowTaskId": "_5ww-rW_nowTaskId", "nowText": "_5ww-rW_nowText", "nowbar": "_5ww-rW_nowbar", "nowitem": "_5ww-rW_nowitem", "older": "_5ww-rW_older", "panel": "_5ww-rW_panel", "panelActions": "_5ww-rW_panelActions", "panelEmpty": "_5ww-rW_panelEmpty", "panelError": "_5ww-rW_panelError", "panelHeader": "_5ww-rW_panelHeader", "panelSheet": "_5ww-rW_panelSheet", "panelTab": "_5ww-rW_panelTab", "panelTitle": "_5ww-rW_panelTitle", "panelWindow": "_5ww-rW_panelWindow", "phaseTag": "_5ww-rW_phaseTag", "planActions": "_5ww-rW_planActions", "planApprove": "_5ww-rW_planApprove", "planBar": "_5ww-rW_planBar", "planBarText": "_5ww-rW_planBarText", "planCancel": "_5ww-rW_planCancel", "planChat": "_5ww-rW_planChat", "planDiscard": "_5ww-rW_planDiscard", "planDiscardArm": "_5ww-rW_planDiscardArm", "planEditor": "_5ww-rW_planEditor", "planEditorActions": "_5ww-rW_planEditorActions", "planEditorAdd": "_5ww-rW_planEditorAdd", "planEditorEmpty": "_5ww-rW_planEditorEmpty", "planEditorHeading": "_5ww-rW_planEditorHeading", "planEditorInput": "_5ww-rW_planEditorInput", "planEditorName": "_5ww-rW_planEditorName", "planEditorRemove": "_5ww-rW_planEditorRemove", "planEditorRow": "_5ww-rW_planEditorRow", "planEditorSection": "_5ww-rW_planEditorSection", "planEditorSubject": "_5ww-rW_planEditorSubject", "planEditorTaskId": "_5ww-rW_planEditorTaskId", "planEditorToggle": "_5ww-rW_planEditorToggle", "planError": "_5ww-rW_planError", "refreshButton": "_5ww-rW_refreshButton", "retryButton": "_5ww-rW_retryButton", "ringSeg": "_5ww-rW_ringSeg", "ringSvg": "_5ww-rW_ringSvg", "segbar": "_5ww-rW_segbar", "seglegend": "_5ww-rW_seglegend", "segtrack": "_5ww-rW_segtrack", "skeletonRow": "_5ww-rW_skeletonRow", "sl": "_5ww-rW_sl", "staleNote": "_5ww-rW_staleNote", "staleRetry": "_5ww-rW_staleRetry", "stopActions": "_5ww-rW_stopActions", "stopButton": "_5ww-rW_stopButton", "stopCancel": "_5ww-rW_stopCancel", "stopConfirm": "_5ww-rW_stopConfirm", "stopConfirmBox": "_5ww-rW_stopConfirmBox", "stopError": "_5ww-rW_stopError", "stream": "_5ww-rW_stream", "streamBody": "_5ww-rW_streamBody", "streamDetail": "_5ww-rW_streamDetail", "streamEmpty": "_5ww-rW_streamEmpty", "streamMerge": "_5ww-rW_streamMerge", "streamRow": "_5ww-rW_streamRow", "streamTaskId": "_5ww-rW_streamTaskId", "streamText": "_5ww-rW_streamText", "streamTime": "_5ww-rW_streamTime", "streamWho": "_5ww-rW_streamWho", "streamWhoBtn": "_5ww-rW_streamWhoBtn", "sw": "_5ww-rW_sw", "tabTitleIcon": "_5ww-rW_tabTitleIcon", "tabTitleLabel": "_5ww-rW_tabTitleLabel", "taskPop": "_5ww-rW_taskPop", "taskPopDesc": "_5ww-rW_taskPopDesc", "taskPopKey": "_5ww-rW_taskPopKey", "taskPopMeta": "_5ww-rW_taskPopMeta", "taskPopRow": "_5ww-rW_taskPopRow", "tcAssignee": "_5ww-rW_tcAssignee", "tcElapsed": "_5ww-rW_tcElapsed", "tcFoot": "_5ww-rW_tcFoot", "tcId": "_5ww-rW_tcId", "tcStatus": "_5ww-rW_tcStatus", "tcSubj": "_5ww-rW_tcSubj", "tcTop": "_5ww-rW_tcTop", "tcard": "_5ww-rW_tcard", "teamCard": "_5ww-rW_teamCard", "teamGoal": "_5ww-rW_teamGoal", "teamHeader": "_5ww-rW_teamHeader", "teamList": "_5ww-rW_teamList", "teamLogo": "_5ww-rW_teamLogo", "teamName": "_5ww-rW_teamName", "teamNote": "_5ww-rW_teamNote", "teamTitleBlock": "_5ww-rW_teamTitleBlock", "teamsx-badge-breath": "_5ww-rW_teamsx-badge-breath", "teamsx-fade-in": "_5ww-rW_teamsx-fade-in", "teamsx-now-pulse": "_5ww-rW_teamsx-now-pulse", "teamsx-sheet-up": "_5ww-rW_teamsx-sheet-up", "teamsx-spin": "_5ww-rW_teamsx-spin", "teamsx-window-in": "_5ww-rW_teamsx-window-in", "tokviz": "_5ww-rW_tokviz", "trend": "_5ww-rW_trend", "v1ActionBtn": "_5ww-rW_v1ActionBtn", "v1ActionZone": "_5ww-rW_v1ActionZone", "v1Avatar": "_5ww-rW_v1Avatar", "v1Card": "_5ww-rW_v1Card", "v1CtxTag": "_5ww-rW_v1CtxTag", "v1DagBox": "_5ww-rW_v1DagBox", "v1DagHint": "_5ww-rW_v1DagHint", "v1DagLegend": "_5ww-rW_v1DagLegend", "v1DagLegendItem": "_5ww-rW_v1DagLegendItem", "v1DagNode": "_5ww-rW_v1DagNode", "v1DagRect": "_5ww-rW_v1DagRect", "v1DagScroll": "_5ww-rW_v1DagScroll", "v1DagSvg": "_5ww-rW_v1DagSvg", "v1DepTag": "_5ww-rW_v1DepTag", "v1Desc": "_5ww-rW_v1Desc", "v1DividerList": "_5ww-rW_v1DividerList", "v1EditorToggle": "_5ww-rW_v1EditorToggle", "v1HaltBanner": "_5ww-rW_v1HaltBanner", "v1HeadingGroup": "_5ww-rW_v1HeadingGroup", "v1Hero": "_5ww-rW_v1Hero", "v1HeroMeta": "_5ww-rW_v1HeroMeta", "v1HeroTop": "_5ww-rW_v1HeroTop", "v1Instrument": "_5ww-rW_v1Instrument", "v1LegendLine": "_5ww-rW_v1LegendLine", "v1MemberDot": "_5ww-rW_v1MemberDot", "v1MemberPill": "_5ww-rW_v1MemberPill", "v1MemoryPill": "_5ww-rW_v1MemoryPill", "v1MetaPlain": "_5ww-rW_v1MetaPlain", "v1MiniTrack": "_5ww-rW_v1MiniTrack", "v1ModelTag": "_5ww-rW_v1ModelTag", "v1PctBlock": "_5ww-rW_v1PctBlock", "v1PctSub": "_5ww-rW_v1PctSub", "v1PctVal": "_5ww-rW_v1PctVal", "v1PhaseBadge": "_5ww-rW_v1PhaseBadge", "v1PillRow": "_5ww-rW_v1PillRow", "v1ProgressMember": "_5ww-rW_v1ProgressMember", "v1ProgressTrack": "_5ww-rW_v1ProgressTrack", "v1ReadoutCol": "_5ww-rW_v1ReadoutCol", "v1ReadoutGrid": "_5ww-rW_v1ReadoutGrid", "v1ReadoutLabel": "_5ww-rW_v1ReadoutLabel", "v1ReadoutVal": "_5ww-rW_v1ReadoutVal", "v1RepairTag": "_5ww-rW_v1RepairTag", "v1RosterActions": "_5ww-rW_v1RosterActions", "v1RosterDone": "_5ww-rW_v1RosterDone", "v1RosterIdentity": "_5ww-rW_v1RosterIdentity", "v1RosterName": "_5ww-rW_v1RosterName", "v1RosterNameRow": "_5ww-rW_v1RosterNameRow", "v1RosterNames": "_5ww-rW_v1RosterNames", "v1RosterProgressRow": "_5ww-rW_v1RosterProgressRow", "v1RosterRight": "_5ww-rW_v1RosterRight", "v1RosterRole": "_5ww-rW_v1RosterRole", "v1RosterRow": "_5ww-rW_v1RosterRow", "v1RosterTags": "_5ww-rW_v1RosterTags", "v1RosterTask": "_5ww-rW_v1RosterTask", "v1RosterTok": "_5ww-rW_v1RosterTok", "v1RosterTop": "_5ww-rW_v1RosterTop", "v1SlotBar": "_5ww-rW_v1SlotBar", "v1SlotSeg": "_5ww-rW_v1SlotSeg", "v1StateText": "_5ww-rW_v1StateText", "v1StatusText": "_5ww-rW_v1StatusText", "v1StopBtn": "_5ww-rW_v1StopBtn", "v1StopWrap": "_5ww-rW_v1StopWrap", "v1TabBar": "_5ww-rW_v1TabBar", "v1TabBody": "_5ww-rW_v1TabBody", "v1TabBtn": "_5ww-rW_v1TabBtn", "v1TabCount": "_5ww-rW_v1TabCount", "v1TabThumb": "_5ww-rW_v1TabThumb", "v1TabWrap": "_5ww-rW_v1TabWrap", "v1TakeoverTag": "_5ww-rW_v1TakeoverTag", "v1TaskDesc": "_5ww-rW_v1TaskDesc", "v1TaskHeartbeat": "_5ww-rW_v1TaskHeartbeat", "v1TaskId": "_5ww-rW_v1TaskId", "v1TaskMeta": "_5ww-rW_v1TaskMeta", "v1TaskMetric": "_5ww-rW_v1TaskMetric", "v1TaskRow": "_5ww-rW_v1TaskRow", "v1TaskTitle": "_5ww-rW_v1TaskTitle", "v1TaskTitleWrap": "_5ww-rW_v1TaskTitleWrap", "v1TaskTok": "_5ww-rW_v1TaskTok", "v1TaskTop": "_5ww-rW_v1TaskTop", "v1TimelineWrap": "_5ww-rW_v1TimelineWrap", "v1Title": "_5ww-rW_v1Title", "v1UnreadBadge": "_5ww-rW_v1UnreadBadge", "v1Workspace": "_5ww-rW_v1Workspace", "wm": "_5ww-rW_wm", "wmFill": "_5ww-rW_wmFill", "wmLabel": "_5ww-rW_wmLabel", "wmbar": "_5ww-rW_wmbar" };

// .lib-staging/client/icons.js
var import_jsx_runtime = require("react/jsx-runtime");

// .lib-staging/client/icon-data.js
var ICON_STROKE = {
  width: 1.8,
  linecap: "round",
  linejoin: "round"
};
var ICONS = {
  // ── brand ──
  "teams-x-logo": {
    label: "TeamsX",
    // Robot head — the captain's mark (user-supplied artwork, fill-based).
    mode: "fill",
    viewBox: "0 0 1024 1024",
    body: '<path d="M329.142857 347.428571a18.285714 18.285714 0 0 1 2.139429 36.443429L329.142857 384h-36.571428a91.428571 91.428571 0 0 0-91.337143 87.460571L201.142857 475.428571v182.857143a91.428571 91.428571 0 0 0 87.460572 91.337143L292.571429 749.714286h438.857142a91.428571 91.428571 0 0 0 91.337143-87.460572L822.857143 658.285714V475.428571a91.428571 91.428571 0 0 0-87.460572-91.337142L731.428571 384h-36.571428a18.285714 18.285714 0 0 1-2.139429-36.443429L694.857143 347.428571h36.571428a128 128 0 0 1 127.926858 123.611429L859.428571 475.428571v182.857143a128 128 0 0 1-123.611428 127.926857L731.428571 786.285714H292.571429a128 128 0 0 1-127.926858-123.611428L164.571429 658.285714V475.428571a128 128 0 0 1 123.611428-127.926857L292.571429 347.428571h36.571428z m54.857143 146.285715a36.571429 36.571429 0 1 1 0 73.142857 36.571429 36.571429 0 0 1 0-73.142857z m256 0a36.571429 36.571429 0 1 1 0 73.142857 36.571429 36.571429 0 0 1 0-73.142857z m44.745143-254.061715a18.285714 18.285714 0 0 1 8.173714 24.521143C664.941714 320.128 581.924571 384 512 384s-152.941714-63.853714-180.918857-119.826286a18.285714 18.285714 0 0 1 32.694857-16.347428C386.084571 292.443429 457.581714 347.428571 512 347.428571s125.915429-55.003429 148.224-99.602285a18.285714 18.285714 0 0 1 24.521143-8.173715z"/>'
  },
  // ── member roles ──
  "role-lead": {
    label: "Team lead",
    body: '<path d="M12 3l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 8.7l5.4-.8z"/>'
  },
  "role-researcher": {
    label: "Researcher",
    body: [
      '<circle cx="10.5" cy="10.5" r="5.5"/>',
      '<path d="M14.7 14.7 20 20"/>',
      '<path d="M8 10.5h5"/>',
      '<path d="M10.5 8v5"/>'
    ].join("")
  },
  "role-engineer": {
    label: "Engineer",
    body: [
      '<path d="M14.7 6.3a4.2 4.2 0 0 0-5.6 5.6L4 17v3h3l5.1-5.1a4.2 4.2 0 0 0 5.6-5.6l-2.6 2.6-2.4-.6-.6-2.4z"/>'
    ].join("")
  },
  "role-reviewer": {
    label: "Reviewer",
    body: [
      '<circle cx="11" cy="11" r="6.5"/>',
      '<path d="M15.8 15.8 21 21"/>',
      '<path d="m8.2 11 2 2 3.6-3.8"/>'
    ].join("")
  },
  "role-qa": {
    label: "QA",
    body: [
      '<path d="M12 3 4.5 6v5c0 4.6 3.2 8 7.5 9.6 4.3-1.6 7.5-5 7.5-9.6V6z"/>',
      '<path d="m9 11.6 2.1 2.1L15.3 9.5"/>'
    ].join("")
  },
  "role-security": {
    label: "Security",
    body: [
      '<path d="M12 3 4.5 6v5c0 4.6 3.2 8 7.5 9.6 4.3-1.6 7.5-5 7.5-9.6V6z"/>',
      '<circle cx="12" cy="10.5" r="1.9"/>',
      '<path d="M12 12.4v3.4"/>'
    ].join("")
  },
  "role-docs": {
    label: "Docs",
    body: [
      '<path d="M6 3h8l4 4v14H6z"/>',
      '<path d="M14 3v4h4"/>',
      '<path d="M9 12h6"/>',
      '<path d="M9 16h6"/>'
    ].join("")
  },
  "role-designer": {
    label: "Designer",
    body: [
      '<rect x="4" y="4" width="16" height="16" rx="2.5"/>',
      '<circle cx="9" cy="9" r="1.7"/>',
      '<path d="m4.5 17 4.5-4.5 3 3 4-4 3.5 3.5"/>'
    ].join("")
  },
  "role-operator": {
    label: "Operator",
    body: [
      '<circle cx="12" cy="12" r="3"/>',
      '<path d="M12 4.5v2.2M12 17.3v2.2M4.5 12h2.2M17.3 12h2.2M6.7 6.7l1.6 1.6M15.7 15.7l1.6 1.6M17.3 6.7l-1.6 1.6M8.3 15.7l-1.6 1.6"/>'
    ].join("")
  },
  "role-data": {
    label: "Data",
    body: [
      '<ellipse cx="12" cy="5.5" rx="7" ry="2.7"/>',
      '<path d="M5 5.5v13c0 1.5 3.1 2.7 7 2.7s7-1.2 7-2.7v-13"/>',
      '<path d="M5 12c0 1.5 3.1 2.7 7 2.7s7-1.2 7-2.7"/>'
    ].join("")
  },
  // ── member action states ──
  "action-working": {
    label: "Working",
    // Wrench — pairs with a CSS "wobble" animation in the panel.
    body: '<path d="M14.7 6.3a4.2 4.2 0 0 0-5.6 5.6L4 17v3h3l5.1-5.1a4.2 4.2 0 0 0 5.6-5.6l-2.6 2.6-2.4-.6-.6-2.4z"/>'
  },
  "action-thinking": {
    label: "Thinking",
    // Head silhouette with spark dots — pairs with a CSS "blink" animation.
    body: [
      '<path d="M11 4a6.2 6.2 0 0 0-6.2 6.2c0 2.2 1.1 3.7 2.2 5 .8.9 1.2 1.9 1.2 3v.3h6.4v-.6c0-1.1.5-2 1.3-2.9A6.2 6.2 0 0 0 11 4z"/>',
      '<path d="M9.4 21.5h3.6"/>',
      '<path d="M18.5 5.5v-3M20 4h-3"/>'
    ].join("")
  },
  "action-reporting": {
    label: "Reporting",
    // Clipboard with check.
    body: [
      '<rect x="5.5" y="4.5" width="13" height="17" rx="2"/>',
      '<path d="M9 4.5V3h6v1.5"/>',
      '<path d="m9 13 2.1 2.1 4.2-4.2"/>'
    ].join("")
  },
  "action-sending": {
    label: "Sending",
    // Paper plane — pairs with a CSS "fly" animation.
    body: '<path d="M21 3 3.8 10.2l6.4 2.4 2.4 6.4z"/><path d="M21 3 10.2 12.6"/>'
  },
  "action-sleeping": {
    label: "Sleeping",
    // Crescent moon with z's — pairs with a CSS "drift" animation.
    body: [
      '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
      '<path d="M16.5 4.5h3.5l-3.5 3.5h3.5"/>'
    ].join("")
  },
  "action-celebrating": {
    label: "Celebrating",
    // Party popper — pairs with a CSS "pop" animation.
    body: [
      '<path d="m5.2 12.2 6.6 6.6-7.6 2.2a1 1 0 0 1-1.2-1.2z"/>',
      '<path d="M10 8 8.5 9.5"/>',
      '<path d="M14.5 4.5c.5 2-.5 3.5-2 4"/>',
      '<path d="M19.5 9.5c-2-.5-3.5.5-4 2"/>',
      '<path d="M17.5 3.5 16 5"/>',
      '<path d="M20.5 14.5 19 16"/>'
    ].join("")
  }
};
var STATUS_ICONS = {
  "status-open": {
    label: "Open",
    body: '<circle cx="12" cy="12" r="8"/>'
  },
  "status-running": {
    label: "Running",
    body: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>'
  },
  "status-blocked": {
    label: "Blocked",
    body: '<circle cx="12" cy="12" r="8"/><path d="M5.8 5.8l12.4 12.4"/>'
  },
  "status-completed": {
    label: "Completed",
    body: '<circle cx="12" cy="12" r="8"/><path d="m8.2 12.2 2.6 2.6 5-5.4"/>'
  },
  "status-failed": {
    label: "Failed",
    body: '<circle cx="12" cy="12" r="8"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>'
  },
  "status-cancelled": {
    label: "Cancelled",
    body: '<circle cx="12" cy="12" r="8"/><path d="M8.5 12h7"/>'
  }
};

// .lib-staging/client/icons.js
function IconSvg({ definition, label, size = 16, className, decorative }) {
  const fill = definition.mode === "fill";
  return (0, import_jsx_runtime.jsx)("svg", { viewBox: definition.viewBox ?? "0 0 24 24", width: size, height: size, fill: fill ? "currentColor" : "none", stroke: fill ? "none" : "currentColor", strokeWidth: fill ? void 0 : ICON_STROKE.width, strokeLinecap: fill ? void 0 : ICON_STROKE.linecap, strokeLinejoin: fill ? void 0 : ICON_STROKE.linejoin, className, role: decorative === true ? void 0 : "img", "aria-hidden": decorative === true || void 0, "aria-label": decorative === true ? void 0 : label, children: (0, import_jsx_runtime.jsx)("g", { dangerouslySetInnerHTML: { __html: definition.body } }) });
}
function makeIcon(name) {
  const definition = ICONS[name];
  function Component(props) {
    return (0, import_jsx_runtime.jsx)(IconSvg, { definition, label: props.label ?? definition.label, ...props });
  }
  return Component;
}
function makeGlyphIcon(body, label) {
  const definition = { label, body };
  function Component(props) {
    return (0, import_jsx_runtime.jsx)(IconSvg, { definition, label: props.label ?? label, ...props });
  }
  return Component;
}
var GlyphRefresh = makeGlyphIcon(`<polyline points='23 4 23 10 17 10'/><path d='M20.49 15a9 9 0 1 1-2.12-9.36L23 10'/>`, "refresh");
var GlyphClose = makeGlyphIcon(`<path d='M18 6 6 18M6 6l12 12'/>`, "close");
var GlyphProgress = makeGlyphIcon(`<path d='M21 11.5a8.38 8.38 0 0 1-8.5 8.5 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 8.5-8.5 8.38 8.38 0 0 1 8.5 8.5z'/>`, "progress");
var GlyphPause = makeGlyphIcon(`<rect x='6.5' y='4.5' width='4' height='15' rx='1'/><rect x='13.5' y='4.5' width='4' height='15' rx='1'/>`, "pause");
var GlyphClock = makeGlyphIcon(`<circle cx='12' cy='12' r='8.5'/><path d='M12 7.5V12l3 2'/>`, "elapsed");
var GlyphInfo = makeGlyphIcon(`<circle cx='12' cy='12' r='8.5'/><path d='M12 11v5'/><path d='M12 7.6v.2'/>`, "details");
var GlyphInbox = makeGlyphIcon(`<path d='M4.5 4.5h15v15h-15z'/><path d='M4.5 13.5h4.4a3.1 3.1 0 0 0 6.2 0h4.4'/>`, "inbox");
function makeStatusIcon(name) {
  const definition = STATUS_ICONS[name];
  function Component(props) {
    return (0, import_jsx_runtime.jsx)(IconSvg, { definition, label: props.label ?? definition.label, ...props });
  }
  return Component;
}
var TeamsXLogo = makeIcon("teams-x-logo");
var RoleLead = makeIcon("role-lead");
var RoleResearcher = makeIcon("role-researcher");
var RoleEngineer = makeIcon("role-engineer");
var RoleReviewer = makeIcon("role-reviewer");
var RoleQa = makeIcon("role-qa");
var RoleSecurity = makeIcon("role-security");
var RoleDocs = makeIcon("role-docs");
var RoleDesigner = makeIcon("role-designer");
var RoleOperator = makeIcon("role-operator");
var RoleData = makeIcon("role-data");
var ROLE_ICONS = {
  lead: RoleLead,
  captain: RoleLead,
  researcher: RoleResearcher,
  engineer: RoleEngineer,
  reviewer: RoleReviewer,
  qa: RoleQa,
  security: RoleSecurity,
  docs: RoleDocs,
  designer: RoleDesigner,
  operator: RoleOperator,
  data: RoleData
};
var ActionWorking = makeIcon("action-working");
var ActionThinking = makeIcon("action-thinking");
var ActionReporting = makeIcon("action-reporting");
var ActionSending = makeIcon("action-sending");
var ActionSleeping = makeIcon("action-sleeping");
var ActionCelebrating = makeIcon("action-celebrating");
var StatusOpen = makeStatusIcon("status-open");
var StatusRunning = makeStatusIcon("status-running");
var StatusBlocked = makeStatusIcon("status-blocked");
var StatusCompleted = makeStatusIcon("status-completed");
var StatusFailed = makeStatusIcon("status-failed");
var StatusCancelled = makeStatusIcon("status-cancelled");
var VISUAL_STATE_ICONS = {
  open: StatusOpen,
  running: StatusRunning,
  blocked: StatusBlocked,
  completed: StatusCompleted,
  failed: StatusFailed,
  cancelled: StatusCancelled
};

// .lib-staging/client/format.js
function countTasks(tasks) {
  const counts = { completed: 0, running: 0, failed: 0, open: 0, cancelled: 0 };
  for (const task of tasks) {
    if (task.status === "cancelled") {
      counts.cancelled += 1;
      continue;
    }
    if (task.status === "completed") {
      counts.completed += 1;
      continue;
    }
    if (task.status === "in_progress" || task.status === "claimed") {
      counts.running += 1;
      continue;
    }
    if (task.status === "failed") {
      counts.failed += 1;
      continue;
    }
    counts.open += 1;
  }
  const denom = tasks.length - counts.cancelled;
  return { ...counts, denom };
}
function format(template, params) {
  if (params === void 0)
    return template;
  return template.replace(/\{(\w+)\}/gu, (match, key) => Object.prototype.hasOwnProperty.call(params, key) ? String(params[key]) : match);
}
function makeT(t) {
  return (key, params) => format(t(key, params), params);
}
function formatTokens(n) {
  if (n < 1e3)
    return String(n);
  if (n < 1e6)
    return `${(n / 1e3).toFixed(n < 1e4 ? 1 : 0)}k`;
  return `${(n / 1e6).toFixed(1)}M`;
}
function formatElapsed(ms) {
  const totalSeconds = Math.floor(ms / 1e3);
  if (totalSeconds < 60)
    return `${totalSeconds}s`;
  const minutes = Math.floor(totalSeconds / 60);
  if (minutes < 60)
    return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours < 24)
    return rest === 0 ? `${hours}h` : `${hours}h${rest}m`;
  return `${Math.floor(hours / 24)}d${hours % 24}h`;
}

// .lib-staging/client/endpoints.js
var TEAMSX_STATE_URL = "/plugins/dsh-teams-x/state";
var TEAMSX_HALT_URL = "/plugins/dsh-teams-x/halt";
var TEAMSX_PAUSE_URL = "/plugins/dsh-teams-x/member/pause";
var TEAMSX_PLAN_URL = "/plugins/dsh-teams-x/plan";

// .lib-staging/client/snapshot-compare.js
function sameValue(a, b) {
  if (a === b)
    return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null)
    return false;
  const arrayA = Array.isArray(a);
  if (arrayA !== Array.isArray(b))
    return false;
  if (arrayA) {
    if (a.length !== b.length)
      return false;
    return a.every((item, index) => sameValue(item, b[index]));
  }
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length)
    return false;
  return keysA.every((key) => Object.prototype.hasOwnProperty.call(b, key) && sameValue(a[key], b[key]));
}
function sameTeamsSnapshots(a, b) {
  if (a === b)
    return true;
  if (a.length !== b.length)
    return false;
  return a.every((team, index) => sameValue(team, b[index]));
}

// .lib-staging/client/api.js
var POLL_INTERVAL_MS = 4e3;
var DISCOVERY_INTERVAL_MS = 1e4;
var INITIAL_LIVE_STATE = { teams: [], error: void 0, stale: false, read: false };
var subscribers = /* @__PURE__ */ new Set();
var liveState = INITIAL_LIVE_STATE;
var inflight;
var pollTimer;
var activeIntervalMs;
function desiredIntervalMs() {
  for (const sub of subscribers) {
    if (sub.fast)
      return POLL_INTERVAL_MS;
  }
  return liveState.teams.length > 0 ? POLL_INTERVAL_MS : DISCOVERY_INTERVAL_MS;
}
function clearPollTimer() {
  if (pollTimer !== void 0 && typeof window !== "undefined" && typeof window.clearInterval === "function") {
    window.clearInterval(pollTimer);
  }
  pollTimer = void 0;
  activeIntervalMs = void 0;
}
function syncPollTimer() {
  if (subscribers.size === 0) {
    clearPollTimer();
    return;
  }
  if (typeof window === "undefined" || typeof window.setInterval !== "function")
    return;
  const nextMs = desiredIntervalMs();
  if (pollTimer !== void 0 && activeIntervalMs === nextMs)
    return;
  clearPollTimer();
  activeIntervalMs = nextMs;
  pollTimer = window.setInterval(() => {
    void pollLiveTeams();
  }, nextMs);
}
function notifySubscribers() {
  for (const sub of [...subscribers]) {
    sub.listener(liveState);
  }
}
async function pollLiveTeams() {
  if (inflight !== void 0)
    return inflight;
  inflight = (async () => {
    const prev = liveState;
    try {
      const data = await fetchTeams("live");
      const nextTeams = sameTeamsSnapshots(prev.teams, data) ? prev.teams : data;
      const next = {
        teams: nextTeams,
        error: void 0,
        stale: false,
        read: true
      };
      const changed = next.teams !== prev.teams || next.error !== prev.error || next.stale !== prev.stale || next.read !== prev.read;
      liveState = next;
      if (subscribers.size > 0) {
        syncPollTimer();
        if (changed)
          notifySubscribers();
      }
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : String(cause);
      const next = {
        teams: prev.teams,
        error: message,
        stale: true,
        read: prev.read
      };
      const changed = next.error !== prev.error || next.stale !== prev.stale;
      liveState = next;
      if (subscribers.size > 0 && changed)
        notifySubscribers();
    } finally {
      inflight = void 0;
    }
  })();
  return inflight;
}
function subscribeLiveTeams(listener, options) {
  const entry = { listener, fast: options?.fast === true };
  const first = subscribers.size === 0;
  subscribers.add(entry);
  if (liveState.read)
    listener(liveState);
  syncPollTimer();
  if (first || entry.fast) {
    void pollLiveTeams();
  }
  return () => {
    subscribers.delete(entry);
    syncPollTimer();
  };
}
async function refreshLiveTeams() {
  await pollLiveTeams();
}
async function fetchTeams(viewMode) {
  const url = viewMode === "archive" ? `${TEAMSX_STATE_URL}?archived=1` : TEAMSX_STATE_URL;
  const response = await fetch(url, { headers: { accept: "application/json" } });
  if (!response.ok)
    throw new Error(`HTTP ${response.status}`);
  const body = await response.json();
  return body.teams;
}
async function haltTeam(captainSessionId, teamId) {
  const response = await fetch(TEAMSX_HALT_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ sessionId: captainSessionId, teamId })
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: `HTTP ${response.status}` }));
    throw new Error(body.error ?? `HTTP ${response.status}`);
  }
}
async function pauseMember(captainSessionId, teamId, memberName) {
  const response = await fetch(TEAMSX_PAUSE_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ sessionId: captainSessionId, teamId, memberName })
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: `HTTP ${response.status}` }));
    throw new Error(body.error ?? `HTTP ${response.status}`);
  }
}
async function planAction(captainSessionId, teamId, action) {
  const response = await fetch(TEAMSX_PLAN_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ sessionId: captainSessionId, teamId, action })
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: `HTTP ${response.status}` }));
    throw new Error(body.error ?? `HTTP ${response.status}`);
  }
}

// .lib-staging/client/panel-body.js
var import_jsx_runtime8 = require("react/jsx-runtime");
var import_react6 = require("react");

// .lib-staging/client/team-card.js
var import_jsx_runtime7 = require("react/jsx-runtime");
var import_react5 = require("react");

// .lib-staging/client/dag-graph.js
var import_jsx_runtime2 = require("react/jsx-runtime");
function toneOf(task) {
  if (task.state === "blocked")
    return "blocked";
  if (task.status === "in_progress" || task.status === "claimed")
    return "running";
  if (task.status === "completed")
    return "done";
  if (task.status === "failed")
    return "failed";
  return "pending";
}
var NODE_W = 128;
var NODE_H = 54;
var GAP_X = 28;
var GAP_Y = 16;
var PAD_X = 12;
var TOP_AXIS_Y = 20;
var NODE_START_Y = 30;
var TONE_COLOR = {
  done: "var(--tx-ok)",
  running: "var(--tx-accent)",
  failed: "var(--tx-bad)",
  blocked: "var(--tx-warn)",
  pending: "var(--tx-text-3)"
};
function truncateLabel(text, maxChars = 7) {
  return text.length > maxChars ? `${text.slice(0, maxChars)}\u2026` : text;
}
function DagGraph({ tasks, selectedTaskId, onSelectTask, t }) {
  if (tasks.length === 0)
    return null;
  const layers = /* @__PURE__ */ new Map();
  for (const task of tasks) {
    const depth = Number.isFinite(task.depth) ? task.depth : 0;
    const bucket = layers.get(depth);
    if (bucket === void 0)
      layers.set(depth, [task]);
    else
      bucket.push(task);
  }
  const depths = [...layers.keys()].sort((a, b) => a - b);
  const maxRows = Math.max(...[...layers.values()].map((rows) => rows.length));
  const hasRepair = tasks.some((task) => task.repairOf !== void 0 && task.repairOf !== "");
  const bottomPad = hasRepair ? 28 : 12;
  const contentH = maxRows * NODE_H + Math.max(0, maxRows - 1) * GAP_Y;
  const totalW = PAD_X * 2 + depths.length * NODE_W + Math.max(0, depths.length - 1) * GAP_X;
  const totalH = NODE_START_Y + contentH + bottomPad;
  const positions = /* @__PURE__ */ new Map();
  depths.forEach((depth, colIdx) => {
    const rows = layers.get(depth) ?? [];
    const colH = rows.length * NODE_H + Math.max(0, rows.length - 1) * GAP_Y;
    const startY = NODE_START_Y + (contentH - colH) / 2;
    rows.forEach((task, rowIdx) => {
      positions.set(task.id, {
        x: PAD_X + colIdx * (NODE_W + GAP_X),
        y: startY + rowIdx * (NODE_H + GAP_Y)
      });
    });
  });
  return (0, import_jsx_runtime2.jsxs)("div", { className: ActivityPanel_default.v1DagBox, children: [(0, import_jsx_runtime2.jsx)("div", { className: ActivityPanel_default.v1DagScroll, children: (0, import_jsx_runtime2.jsxs)("svg", { className: ActivityPanel_default.v1DagSvg, width: totalW, height: totalH, viewBox: `0 0 ${totalW} ${totalH}`, role: "img", "aria-label": t("v1.tab.tasks"), children: [(0, import_jsx_runtime2.jsxs)("defs", { children: [(0, import_jsx_runtime2.jsx)("marker", { id: "tx-v3-arrow-dep", markerWidth: "7", markerHeight: "7", refX: "5", refY: "3.5", orient: "auto", children: (0, import_jsx_runtime2.jsx)("path", { d: "M0,0.5 L5.5,3.5 L0,6.5 Z", fill: "var(--tx-viz-edge)" }) }), (0, import_jsx_runtime2.jsx)("marker", { id: "tx-v3-arrow-repair", markerWidth: "7", markerHeight: "7", refX: "5", refY: "3.5", orient: "auto", children: (0, import_jsx_runtime2.jsx)("path", { d: "M0,0.5 L5.5,3.5 L0,6.5 Z", fill: "var(--tx-bad)" }) })] }), depths.map((depth, colIdx) => {
    const x = PAD_X + colIdx * (NODE_W + GAP_X);
    return (0, import_jsx_runtime2.jsx)("text", { x: x + 2, y: TOP_AXIS_Y - 4, fontSize: 12, fill: "var(--tx-text-3)", children: `Stage ${depth}` }, `stage-${depth}`);
  }), tasks.flatMap((task) => task.dependencies.map((depId) => {
    const from = positions.get(depId);
    const to = positions.get(task.id);
    if (from === void 0 || to === void 0)
      return null;
    const isRepair = task.repairOf === depId;
    if (isRepair) {
      const sx = from.x + NODE_W / 2;
      const ex = to.x + NODE_W / 2;
      const yBot = Math.max(from.y, to.y) + NODE_H;
      const curveY = yBot + 18;
      const labelText = `R${task.round ?? 1}`;
      return (0, import_jsx_runtime2.jsxs)("g", { children: [(0, import_jsx_runtime2.jsx)("path", { d: `M ${sx} ${from.y + NODE_H} Q ${(sx + ex) / 2} ${curveY + 6} ${ex} ${to.y + NODE_H + 2}`, fill: "none", stroke: "var(--tx-bad)", strokeWidth: 1.5, strokeDasharray: "4 3", markerEnd: "url(#tx-v3-arrow-repair)" }), (0, import_jsx_runtime2.jsx)("text", { x: (sx + ex) / 2, y: curveY + 6, textAnchor: "middle", fontSize: 12, fill: "var(--tx-bad)", children: labelText })] }, `rep-${depId}->${task.id}`);
    }
    const x1 = from.x + NODE_W;
    const y1 = from.y + NODE_H / 2;
    const x2 = to.x - 2;
    const y2 = to.y + NODE_H / 2;
    const mx = (x1 + x2) / 2;
    return (0, import_jsx_runtime2.jsx)("path", { d: `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`, fill: "none", stroke: "var(--tx-viz-edge)", strokeWidth: 1.5, markerEnd: "url(#tx-v3-arrow-dep)" }, `${depId}->${task.id}`);
  })), tasks.map((task) => {
    const pos = positions.get(task.id);
    if (pos === void 0)
      return null;
    const tone = toneOf(task);
    const selected = selectedTaskId === task.id;
    const isRepair = task.repairOf !== void 0 && task.repairOf !== "";
    const stroke = selected ? "var(--tx-accent)" : isRepair ? "var(--tx-bad)" : "var(--tx-hairline)";
    const title = `${task.id.toUpperCase()}${task.round !== void 0 ? ` R${task.round}` : ""}`;
    return (0, import_jsx_runtime2.jsxs)("g", { className: ActivityPanel_default.v1DagNode, role: "button", tabIndex: 0, "aria-label": `${task.id} ${task.subject}`, onClick: () => {
      onSelectTask(task.id);
    }, onKeyDown: (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onSelectTask(task.id);
      }
    }, children: [(0, import_jsx_runtime2.jsx)("rect", { className: ActivityPanel_default.v1DagRect, x: pos.x, y: pos.y, width: NODE_W, height: NODE_H, rx: 8, fill: "var(--tx-surface-hover)", stroke, strokeWidth: selected ? 1.5 : 1 }), (0, import_jsx_runtime2.jsx)("rect", { x: pos.x, y: pos.y + 8, width: 3, height: NODE_H - 16, rx: 1.5, fill: TONE_COLOR[tone] }), (0, import_jsx_runtime2.jsx)("text", { x: pos.x + 12, y: pos.y + 21, fontSize: 12, fontWeight: 600, fill: "var(--tx-text-1)", children: title }), (0, import_jsx_runtime2.jsx)("text", { x: pos.x + 12, y: pos.y + 40, fontSize: 12, fill: "var(--tx-text-2)", children: truncateLabel(task.subject) })] }, task.id);
  })] }) }), (0, import_jsx_runtime2.jsxs)("div", { className: ActivityPanel_default.v1DagLegend, children: [(0, import_jsx_runtime2.jsxs)("span", { className: ActivityPanel_default.v1DagLegendItem, children: [(0, import_jsx_runtime2.jsx)("span", { className: ActivityPanel_default.v1LegendLine, "aria-hidden": true }), t("v1.dag.dep")] }), hasRepair && (0, import_jsx_runtime2.jsxs)("span", { className: ActivityPanel_default.v1DagLegendItem, children: [(0, import_jsx_runtime2.jsx)("span", { className: ActivityPanel_default.v1LegendLine, "data-repair": true, "aria-hidden": true }), t("v1.dag.repair")] }), (0, import_jsx_runtime2.jsx)("span", { className: ActivityPanel_default.v1DagHint, children: t("v1.dag.hint") })] })] });
}

// .lib-staging/client/plan-review.js
var import_jsx_runtime3 = require("react/jsx-runtime");
var import_react = require("react");
function PlanReviewBar({ team, t }) {
  const [busy, setBusy] = (0, import_react.useState)(void 0);
  const [discardArmed, setDiscardArmed] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)(void 0);
  const runnable = team.members.length > 0 && team.tasks.length > 0;
  const run = async (action) => {
    setBusy(action);
    setError(void 0);
    try {
      await planAction(team.captainSessionId, team.teamId, action);
      if (action === "continue")
        setBusy(void 0);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
      setBusy(void 0);
    }
  };
  return (0, import_jsx_runtime3.jsxs)("div", { className: ActivityPanel_default.planBar, role: "group", "aria-label": t("plan.needsReview"), children: [(0, import_jsx_runtime3.jsx)("p", { className: ActivityPanel_default.planBarText, children: t("plan.needsReview") }), error !== void 0 && (0, import_jsx_runtime3.jsx)("p", { className: ActivityPanel_default.planError, children: error }), (0, import_jsx_runtime3.jsxs)("div", { className: ActivityPanel_default.planActions, children: [(0, import_jsx_runtime3.jsx)("button", { type: "button", className: ActivityPanel_default.planApprove, disabled: busy !== void 0 || !runnable, title: runnable ? void 0 : t("plan.notRunnable"), onClick: () => {
    void run("approve");
  }, children: busy === "approve" ? "\u2026" : t("plan.approve") }), (0, import_jsx_runtime3.jsx)("button", { type: "button", className: ActivityPanel_default.planChat, disabled: busy !== void 0, onClick: () => {
    void run("continue");
  }, children: busy === "continue" ? "\u2026" : t("plan.returnToChat") }), discardArmed ? (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [(0, import_jsx_runtime3.jsx)("button", { type: "button", className: ActivityPanel_default.planCancel, onClick: () => {
    setDiscardArmed(false);
  }, disabled: busy !== void 0, children: t("team.stopCancel") }), (0, import_jsx_runtime3.jsx)("button", { type: "button", className: ActivityPanel_default.planDiscard, onClick: () => {
    void run("discard");
  }, disabled: busy !== void 0, children: busy === "discard" ? "\u2026" : t("plan.discardConfirm") })] }) : (0, import_jsx_runtime3.jsx)("button", { type: "button", className: ActivityPanel_default.planDiscardArm, onClick: () => {
    setDiscardArmed(true);
  }, disabled: busy !== void 0, children: t("plan.discard") })] })] });
}

// .lib-staging/client/rich-text.js
var import_jsx_runtime4 = require("react/jsx-runtime");
var INLINE_PATTERN = /(`[^`\n]+`)|(\*\*[^*\n]+\*\*)|(\*[^*\n]+\*)|(~~[^~\n]+~~)/g;
function renderInline(text, keyPrefix) {
  const nodes = [];
  let cursor = 0;
  let index = 0;
  for (const match of text.matchAll(INLINE_PATTERN)) {
    if (match.index === void 0)
      continue;
    if (match.index > cursor)
      nodes.push(text.slice(cursor, match.index));
    const [raw] = match;
    const key = `${keyPrefix}i${index++}`;
    if (raw.startsWith("`"))
      nodes.push((0, import_jsx_runtime4.jsx)("code", { children: raw.slice(1, -1) }, key));
    else if (raw.startsWith("**"))
      nodes.push((0, import_jsx_runtime4.jsx)("strong", { children: raw.slice(2, -2) }, key));
    else if (raw.startsWith("~~"))
      nodes.push((0, import_jsx_runtime4.jsx)("del", { children: raw.slice(2, -2) }, key));
    else
      nodes.push((0, import_jsx_runtime4.jsx)("em", { children: raw.slice(1, -1) }, key));
    cursor = match.index + raw.length;
  }
  if (cursor < text.length)
    nodes.push(text.slice(cursor));
  return nodes;
}
var LIST_ITEM_PATTERN = /^\s*(?:[-*+]|\d+[.)])\s+(.+)$/;
var FENCE_PATTERN = /^\s*```/;
function renderBlocks(text) {
  const lines = String(text ?? "").split("\n");
  const blocks = [];
  let index = 0;
  let key = 0;
  while (index < lines.length) {
    const line = lines[index] ?? "";
    if (line.trim() === "") {
      index++;
      continue;
    }
    if (FENCE_PATTERN.test(line)) {
      const code = [];
      index++;
      while (index < lines.length && !FENCE_PATTERN.test(lines[index] ?? "")) {
        code.push(lines[index] ?? "");
        index++;
      }
      index++;
      blocks.push((0, import_jsx_runtime4.jsx)("pre", { children: (0, import_jsx_runtime4.jsx)("code", { children: code.join("\n") }) }, `b${key++}`));
      continue;
    }
    const item = LIST_ITEM_PATTERN.exec(line);
    if (item !== null) {
      const ordered = /^\s*\d/.test(line);
      const items = [];
      while (index < lines.length) {
        const next = LIST_ITEM_PATTERN.exec(lines[index] ?? "");
        if (next === null)
          break;
        items.push((0, import_jsx_runtime4.jsx)("li", { children: renderInline(next[1] ?? "", `l${key}`) }, `l${key++}`));
        index++;
      }
      blocks.push(ordered ? (0, import_jsx_runtime4.jsx)("ol", { children: items }, `b${key++}`) : (0, import_jsx_runtime4.jsx)("ul", { children: items }, `b${key++}`));
      continue;
    }
    const paragraph = [];
    while (index < lines.length) {
      const current = lines[index] ?? "";
      if (current.trim() === "" || FENCE_PATTERN.test(current) || LIST_ITEM_PATTERN.test(current))
        break;
      if (paragraph.length > 0)
        paragraph.push((0, import_jsx_runtime4.jsx)("br", {}, `br${key++}`));
      paragraph.push(...renderInline(current, `p${key}-`));
      index++;
    }
    blocks.push((0, import_jsx_runtime4.jsx)("p", { children: paragraph }, `b${key++}`));
  }
  return blocks;
}
function RichText({ text, className }) {
  if (text === void 0 || text.trim() === "")
    return null;
  return (0, import_jsx_runtime4.jsx)("div", { className, children: renderBlocks(text) });
}

// .lib-staging/client/StagedPlanEditor.js
var import_jsx_runtime5 = require("react/jsx-runtime");
var import_react2 = require("react");
function splitDeps(raw) {
  return raw.split(/[,，、;；]/gu).map((item) => item.trim()).filter((item) => item !== "");
}
async function planEdit(captainSessionId, teamId, mutations) {
  const response = await fetch(TEAMSX_PLAN_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ sessionId: captainSessionId, teamId, action: "edit", mutations })
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: `HTTP ${response.status}` }));
    throw new Error(body.error ?? `HTTP ${response.status}`);
  }
}
function initialMembers(team) {
  return team.members.map((member) => ({
    name: member.name,
    role: member.role,
    provider: member.provider,
    model: member.model,
    remove: false
  }));
}
function initialTasks(team) {
  return team.tasks.map((task) => ({
    id: task.id,
    subject: task.subject,
    assignee: task.assignee,
    deps: task.dependencies.join(", "),
    remove: false,
    isNew: false
  }));
}
function StagedPlanEditor({ team, t, onSaved }) {
  const [open, setOpen] = (0, import_react2.useState)(false);
  const [members, setMembers] = (0, import_react2.useState)(() => initialMembers(team));
  const [tasks, setTasks] = (0, import_react2.useState)(() => initialTasks(team));
  const [busy, setBusy] = (0, import_react2.useState)(false);
  const [error, setError] = (0, import_react2.useState)(void 0);
  const reset = () => {
    setMembers(initialMembers(team));
    setTasks(initialTasks(team));
    setError(void 0);
  };
  const save = async () => {
    const mutations = [];
    for (const draft of members) {
      if (draft.remove) {
        mutations.push({ action: "remove_member", memberName: draft.name });
        continue;
      }
      const initial = team.members.find((member) => member.name === draft.name);
      if (initial === void 0)
        continue;
      if (initial.role === draft.role && initial.provider === draft.provider && initial.model === draft.model)
        continue;
      if (draft.provider.trim() === "" || draft.model.trim() === "") {
        setError(t("editor.subjectRequired"));
        return;
      }
      mutations.push({
        action: "update_member",
        memberName: draft.name,
        role: draft.role.trim() || null,
        provider: draft.provider.trim(),
        model: draft.model.trim(),
        reasoningEffort: null,
        executionPrompt: null
      });
    }
    for (const draft of tasks) {
      if (draft.isNew) {
        if (draft.remove)
          continue;
        if (draft.subject.trim() === "" && draft.assignee.trim() === "" && draft.deps.trim() === "")
          continue;
        if (draft.subject.trim() === "") {
          setError(t("editor.subjectRequired"));
          return;
        }
        mutations.push({
          action: "add_task",
          subject: draft.subject.trim(),
          assignee: draft.assignee.trim() || null,
          dependencies: splitDeps(draft.deps)
        });
        continue;
      }
      if (draft.remove) {
        mutations.push({ action: "remove_task", taskId: draft.id });
        continue;
      }
      const initial = team.tasks.find((task) => task.id === draft.id);
      if (initial === void 0)
        continue;
      const deps = splitDeps(draft.deps);
      if (initial.subject === draft.subject && initial.assignee === draft.assignee && initial.dependencies.join(", ") === deps.join(", "))
        continue;
      if (draft.subject.trim() === "") {
        setError(t("editor.subjectRequired"));
        return;
      }
      mutations.push({
        action: "update_task",
        taskId: draft.id,
        subject: draft.subject.trim(),
        assignee: draft.assignee.trim() || null,
        dependencies: deps
      });
    }
    if (mutations.length === 0) {
      setOpen(false);
      return;
    }
    setBusy(true);
    setError(void 0);
    try {
      await planEdit(team.captainSessionId, team.teamId, mutations);
      setBusy(false);
      setOpen(false);
      onSaved();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
      setBusy(false);
    }
  };
  if (!open) {
    return (0, import_jsx_runtime5.jsx)("div", { className: ActivityPanel_default.planEditor, children: (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: ActivityPanel_default.planEditorToggle, onClick: () => {
      setOpen(true);
    }, children: ["\u270E ", t("editor.open")] }) });
  }
  return (0, import_jsx_runtime5.jsxs)("div", { className: ActivityPanel_default.planEditor, role: "form", "aria-label": t("editor.open"), children: [(0, import_jsx_runtime5.jsxs)("div", { className: ActivityPanel_default.planEditorSection, children: [(0, import_jsx_runtime5.jsx)("h5", { className: ActivityPanel_default.planEditorHeading, children: t("editor.members") }), members.map((draft, index) => (0, import_jsx_runtime5.jsxs)("div", { className: ActivityPanel_default.planEditorRow, "data-remove": draft.remove === true || void 0, children: [(0, import_jsx_runtime5.jsx)("span", { className: ActivityPanel_default.planEditorName, title: draft.name, children: draft.name }), (0, import_jsx_runtime5.jsx)("input", { className: ActivityPanel_default.planEditorInput, "aria-label": t("editor.role"), placeholder: t("editor.role"), value: draft.role, disabled: busy || draft.remove, onChange: (event) => {
    const value = event.target.value;
    setMembers((prev) => prev.map((item, i) => i === index ? { ...item, role: value } : item));
  } }), (0, import_jsx_runtime5.jsx)("input", { className: ActivityPanel_default.planEditorInput, "aria-label": t("editor.provider"), placeholder: t("editor.provider"), value: draft.provider, disabled: busy || draft.remove, onChange: (event) => {
    const value = event.target.value;
    setMembers((prev) => prev.map((item, i) => i === index ? { ...item, provider: value } : item));
  } }), (0, import_jsx_runtime5.jsx)("input", { className: ActivityPanel_default.planEditorInput, "aria-label": t("editor.model"), placeholder: t("editor.model"), value: draft.model, disabled: busy || draft.remove, onChange: (event) => {
    const value = event.target.value;
    setMembers((prev) => prev.map((item, i) => i === index ? { ...item, model: value } : item));
  } }), (0, import_jsx_runtime5.jsx)("button", { type: "button", className: ActivityPanel_default.planEditorRemove, disabled: busy, onClick: () => {
    setMembers((prev) => prev.map((item, i) => i === index ? { ...item, remove: !item.remove } : item));
  }, children: draft.remove ? t("editor.restore") : t("editor.remove") })] }, draft.name)), members.length === 0 && (0, import_jsx_runtime5.jsxs)("p", { className: ActivityPanel_default.planEditorEmpty, children: [t("editor.members"), ": 0"] })] }), (0, import_jsx_runtime5.jsxs)("div", { className: ActivityPanel_default.planEditorSection, children: [(0, import_jsx_runtime5.jsx)("h5", { className: ActivityPanel_default.planEditorHeading, children: t("editor.tasks") }), tasks.map((draft, index) => (0, import_jsx_runtime5.jsxs)("div", { className: ActivityPanel_default.planEditorRow, "data-remove": draft.remove === true || void 0, children: [(0, import_jsx_runtime5.jsx)("span", { className: ActivityPanel_default.planEditorTaskId, children: draft.isNew ? "\uFF0B" : draft.id }), (0, import_jsx_runtime5.jsx)("input", { className: `${ActivityPanel_default.planEditorInput} ${ActivityPanel_default.planEditorSubject}`, "aria-label": t("editor.subject"), placeholder: t("editor.subject"), value: draft.subject, disabled: busy || draft.remove, onChange: (event) => {
    const value = event.target.value;
    setTasks((prev) => prev.map((item, i) => i === index ? { ...item, subject: value } : item));
  } }), (0, import_jsx_runtime5.jsx)("input", { className: ActivityPanel_default.planEditorInput, "aria-label": t("editor.assignee"), placeholder: t("editor.assignee"), value: draft.assignee, disabled: busy || draft.remove, onChange: (event) => {
    const value = event.target.value;
    setTasks((prev) => prev.map((item, i) => i === index ? { ...item, assignee: value } : item));
  } }), (0, import_jsx_runtime5.jsx)("input", { className: ActivityPanel_default.planEditorInput, "aria-label": t("editor.deps"), placeholder: t("editor.depsHint"), value: draft.deps, disabled: busy || draft.remove, onChange: (event) => {
    const value = event.target.value;
    setTasks((prev) => prev.map((item, i) => i === index ? { ...item, deps: value } : item));
  } }), (0, import_jsx_runtime5.jsx)("button", { type: "button", className: ActivityPanel_default.planEditorRemove, disabled: busy, onClick: () => {
    setTasks((prev) => prev.map((item, i) => i === index ? { ...item, remove: !item.remove } : item));
  }, children: draft.remove ? t("editor.restore") : t("editor.remove") })] }, draft.id)), (0, import_jsx_runtime5.jsx)("button", { type: "button", className: ActivityPanel_default.planEditorAdd, disabled: busy, onClick: () => {
    setTasks((prev) => [...prev, {
      id: `new-${prev.length + 1}`,
      subject: "",
      assignee: "",
      deps: "",
      remove: false,
      isNew: true
    }]);
  }, children: t("editor.addTask") })] }), error !== void 0 && (0, import_jsx_runtime5.jsx)("p", { className: ActivityPanel_default.planError, children: error }), (0, import_jsx_runtime5.jsxs)("div", { className: ActivityPanel_default.planEditorActions, children: [(0, import_jsx_runtime5.jsx)("button", { type: "button", className: ActivityPanel_default.planApprove, disabled: busy, onClick: () => {
    void save();
  }, children: busy ? t("editor.saving") : t("editor.save") }), (0, import_jsx_runtime5.jsx)("button", { type: "button", className: ActivityPanel_default.planCancel, disabled: busy, onClick: () => {
    reset();
    setOpen(false);
  }, children: t("editor.cancel") })] })] });
}

// .lib-staging/client/live-activity.js
var import_react3 = require("react");

// .lib-staging/client/client-runtime.js
var sessions;
function provideSessions(face) {
  sessions = face;
}
function peekSessions() {
  return sessions;
}

// .lib-staging/client/live-activity.js
var BEAT_TTL_MS = 3e4;
var SWEEP_INTERVAL_MS = 15e3;
function useLiveBeats(memberIds) {
  const [beats, setBeats] = (0, import_react3.useState)({});
  const idsKey = memberIds.join("\0");
  (0, import_react3.useEffect)(() => {
    const sessions2 = peekSessions();
    if (sessions2 === void 0)
      return void 0;
    const ids = idsKey === "" ? [] : idsKey.split("\0");
    const disposers = /* @__PURE__ */ new Map();
    const publish = (id, running) => {
      setBeats((prev) => {
        const current = prev[id];
        if (current !== void 0 && current.running === running)
          return prev;
        return { ...prev, [id]: { running, seenAt: Date.now() } };
      });
    };
    for (const id of ids) {
      if (id === "" || disposers.has(id))
        continue;
      try {
        const scope = sessions2.scope(id);
        const face = scope === void 0 ? void 0 : sessions2.sessionOf(scope);
        if (face === void 0)
          continue;
        const onBeat = () => {
          const snapshot = face.getSnapshot();
          publish(id, snapshot.running);
        };
        const dispose = face.subscribe(onBeat);
        disposers.set(id, typeof dispose === "function" ? dispose : () => {
        });
        onBeat();
      } catch {
      }
    }
    return () => {
      for (const dispose of disposers.values())
        dispose();
    };
  }, [idsKey]);
  (0, import_react3.useEffect)(() => {
    const timer = window.setInterval(() => {
      setBeats((prev) => {
        const now = Date.now();
        const expired = Object.keys(prev).filter((id) => now - (prev[id]?.seenAt ?? 0) > BEAT_TTL_MS);
        if (expired.length === 0)
          return prev;
        const next = { ...prev };
        for (const id of expired)
          delete next[id];
        return next;
      });
    }, SWEEP_INTERVAL_MS);
    return () => {
      window.clearInterval(timer);
    };
  }, []);
  return beats;
}
function beatActivity(activity, beat, now = Date.now()) {
  if (beat === void 0 || now - beat.seenAt > BEAT_TTL_MS)
    return activity;
  if (beat.running)
    return "working";
  return activity === "working" ? "idle" : activity;
}

// .lib-staging/client/member-identity.js
var MEMBER_INK_SLOTS = 6;
function memberInkIndex(name) {
  let hash = 2166136261;
  for (let index = 0; index < name.length; index++) {
    hash ^= name.charCodeAt(index);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return hash % MEMBER_INK_SLOTS;
}
function memberInk(name) {
  return `var(--tx-mate-${memberInkIndex(name)})`;
}
var SIGIL_RULES = [
  [/队长|captain|\blead\b|统筹|拆解|派发|汇总|协调/, "lead"],
  [/secur|审计|安全|风险|threat|audit/, "security"],
  [/\bqa\b|测试|质量|验证|验收|\btest|verif|quality/, "qa"],
  [/审阅|评审|校对|proofread|\breview/, "reviewer"],
  [/调研|研究|论文|科研|科学|实验|research|scientif/, "researcher"],
  [/文档|写作|文案|撰写|规范|\bdoc|writer|\bspec/, "docs"],
  [/数据|分析|指标|资料|\bdata\b|analys|metric/, "data"],
  [/设计|视觉|交互|前端|\bui\b|\bux\b|design|front/, "designer"],
  [/运维|部署|发布|构建|\bops\b|deploy|release|\bci\b|\bbuild\b/, "operator"],
  [/工程|开发|编程|代码|后端|实现|求解|engineer|\bdev\b|backend|\bapi\b|program|coding/, "engineer"]
];
function memberSigil(name, role) {
  const identity = `${name} ${role}`.toLowerCase();
  for (const [pattern, sigil] of SIGIL_RULES) {
    if (pattern.test(identity))
      return sigil;
  }
  return void 0;
}

// .lib-staging/client/timeline-stream.js
var import_jsx_runtime6 = require("react/jsx-runtime");
var import_react4 = require("react");
var import_react_dom = require("react-dom");
var OP_VERB_KEYS = {
  "team-created": "op.team-created",
  "member-added": "op.member-added",
  "member-removed": "op.member-removed",
  "task-created": "op.task-created",
  "plan-edited": "op.plan-edited",
  "plan-feedback-requested": "op.plan-feedback-requested",
  "team-approved": "op.team-approved",
  "plan-discarded": "op.plan-discarded",
  "team-halted": "op.team-halted",
  "team-resumed": "op.team-resumed",
  "team-deleted": "op.team-deleted",
  "memory-recalled": "op.memory-recalled",
  "memory-promoted": "op.memory-promoted",
  "task-dispatched": "op.task-dispatched",
  "task-claimed": "op.task-claimed",
  "task-progress": "op.task-progress",
  "task-updated": "op.task-updated",
  "task-reassigned": "op.task-reassigned",
  "task-shadow-takeover": "op.task-shadow-takeover",
  "message-sent": "op.message-sent",
  "dispatch-rolled-back": "op.dispatch-rolled-back",
  "repair-derived": "op.repair-derived",
  "repair-cancelled": "op.repair-cancelled",
  "repair-round-limit": "op.repair-round-limit",
  "repair-skip-duplicate": "op.repair-skip-duplicate",
  "stalled-orphan-requeued": "op.stalled-orphan-requeued",
  "stranded-captain-task-requeued": "op.stranded-captain-task-requeued",
  "stall-parked-notify": "op.stall-parked-notify",
  "stall-running-notify": "op.stall-running-notify"
};
function operationVerb(t, action) {
  const key = OP_VERB_KEYS[action];
  return key !== void 0 ? t(key) : action;
}
var IN_FLIGHT = /* @__PURE__ */ new Set(["task-dispatched", "task-claimed", "task-progress"]);
var MERGE_WINDOW_MS = 6e4;
var FRESH_ROW_LIMIT = 10;
function buildStreamEntries(operations, messages) {
  const newestByTask = /* @__PURE__ */ new Map();
  for (const op of operations) {
    if (op.taskId === void 0)
      continue;
    const current = newestByTask.get(op.taskId);
    if (current === void 0 || op.ts >= current.ts)
      newestByTask.set(op.taskId, op);
  }
  const raw = [
    ...operations.map((op) => ({
      key: `op-${op.ts}-${op.actor}-${op.action}`,
      kind: "op",
      ts: op.ts,
      op,
      count: 1,
      anchor: op.taskId !== void 0 && newestByTask.get(op.taskId) === op
    })),
    ...messages.map((message, index) => ({
      key: `msg-${message.ts ?? 0}-${index}`,
      kind: "inbox",
      ts: message.ts ?? 0,
      message,
      count: 1,
      anchor: false
    }))
  ].sort((a, b) => b.ts - a.ts);
  const merged = [];
  for (const entry of raw) {
    const last = merged[merged.length - 1];
    if (entry.kind === "op" && last !== void 0 && last.kind === "op" && last.op !== void 0 && entry.op !== void 0 && last.op.actor === entry.op.actor && last.op.action === entry.op.action && last.op.ts - entry.op.ts <= MERGE_WINDOW_MS) {
      merged[merged.length - 1] = { ...last, count: last.count + 1 };
      continue;
    }
    merged.push(entry);
  }
  return merged;
}
function rowKind(entry) {
  if (entry.kind === "inbox")
    return "inbox";
  const action = entry.op?.action;
  if (action === "task-failed")
    return "bad";
  if (action === "task-completed")
    return "ok";
  if (entry.op?.taskId !== void 0)
    return "task";
  return "op";
}
function applyStreamFilter(entries, filter) {
  if (filter === "all")
    return entries;
  if (filter === "task")
    return entries.filter((entry) => entry.kind === "op" && entry.op?.taskId !== void 0);
  if (filter === "msg")
    return entries.filter((entry) => entry.kind === "inbox");
  return entries.filter((entry) => entry.kind === "inbox" ? entry.message?.from === filter.member : entry.op?.actor === filter.member);
}
function sameFilter(a, b) {
  if (a === b)
    return true;
  if (typeof a === "object" && typeof b === "object")
    return a.member === b.member;
  return false;
}
function formatClock(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
}
function formatDay(ts) {
  return new Date(ts).toLocaleDateString([], { month: "numeric", day: "numeric", weekday: "short" });
}
function Trend({ count }) {
  const steps = Math.min(count, 8);
  if (steps < 2)
    return null;
  return (0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.trend, "aria-hidden": true, children: Array.from({ length: steps }, (_, index) => (0, import_jsx_runtime6.jsx)("i", { style: { height: `${Math.min(14, 3 + index * 2)}px` } }, index)) });
}
function TaskStreamCard({ task, t, onOpen }) {
  const StateIcon = VISUAL_STATE_ICONS[task.state];
  const statusKey = `task.status.${task.status}`;
  const shared = task.assignee === "";
  const assignee = shared ? t("task.assignee.shared") : task.assignee === "captain" ? t("task.assignee.captain") : task.assignee;
  const inkStyle = shared ? void 0 : { "--tx-ink": memberInk(task.assignee) };
  return (0, import_jsx_runtime6.jsxs)("button", { type: "button", className: ActivityPanel_default.tcard, "data-state": task.state, onClick: (event) => {
    onOpen(task, event.currentTarget);
  }, "aria-label": `${task.id} ${t(statusKey)} ${assignee}`, children: [(0, import_jsx_runtime6.jsxs)("span", { className: ActivityPanel_default.tcTop, children: [(0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.tcId, children: task.id }), task.kind === "repair" && task.round !== void 0 && task.round > 0 && (0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.chipRepair, title: t("task.roundTitle", { round: task.round }), children: `R${task.round}` }), task.takenOverBy === "captain" && (0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.chipTaken, title: t("task.takenTitle"), children: t("task.taken") }), typeof task.elapsedMs === "number" && (0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.tcElapsed, title: t("task.elapsedTitle"), children: formatElapsed(task.elapsedMs) })] }), (0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.tcSubj, title: task.description || task.subject, children: task.subject }), (0, import_jsx_runtime6.jsxs)("span", { className: ActivityPanel_default.tcFoot, children: [(0, import_jsx_runtime6.jsxs)("span", { className: ActivityPanel_default.tcStatus, children: [StateIcon !== void 0 && (0, import_jsx_runtime6.jsx)(StateIcon, { size: 11, decorative: true }), t(statusKey)] }), task.depth > 0 && (0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.chip, children: t("task.depth", { depth: task.depth }) }), (() => {
    const repairSource = task.repairOf ?? task.dependencies[0];
    if (task.kind !== "repair" || repairSource === void 0 || repairSource === "")
      return null;
    return (0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.chip, "data-note": "source", title: t("task.sourceTitle", { taskId: repairSource }), children: `\u21BB ${repairSource}` });
  })(), typeof task.progressCount === "number" && task.progressCount > 0 && (0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.chip, "data-note": "progress", title: task.progressLatest ?? "", children: `${task.progressCount}\xD7${t("op.task-progress")}` }), task.verdict !== void 0 && (0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.chip, "data-verdict": task.verdict, children: t(`task.verdict.${task.verdict}`) }), task.dependencies.length > 0 && (0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.chip, title: t("task.depsNote", { deps: task.dependencies.join(" ") }), children: `deps ${task.dependencies.join(" ")}` }), (0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.tcAssignee, style: inkStyle, children: assignee })] }), task.status === "in_progress" && (task.progressCount ?? 0) > 1 && (0, import_jsx_runtime6.jsx)(Trend, { count: task.progressCount ?? 0 })] });
}
function TaskPopover({ task, anchor, t, onClose }) {
  const ref = (0, import_react4.useRef)(null);
  const [pos, setPos] = (0, import_react4.useState)(void 0);
  (0, import_react4.useEffect)(() => {
    const rect = anchor.getBoundingClientRect();
    const width = 264;
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - width - 8);
    let top = rect.bottom + 6;
    if (top + 200 > window.innerHeight - 8)
      top = Math.max(8, rect.top - 206);
    setPos({ left, top });
    const close = (event) => {
      const target = event.target;
      if (target === null)
        return;
      if (ref.current?.contains(target) === true || anchor.contains(target) === true)
        return;
      onClose();
    };
    const onKey = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      }
    };
    const onScroll = () => {
      onClose();
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("scroll", onScroll, true);
    };
  }, [anchor, onClose]);
  const statusKey = `task.status.${task.status}`;
  return (0, import_react_dom.createPortal)((0, import_jsx_runtime6.jsxs)("div", { ref, className: ActivityPanel_default.taskPop, style: pos === void 0 ? { visibility: "hidden" } : { left: `${pos.left}px`, top: `${pos.top}px` }, role: "dialog", "aria-label": task.subject, children: [(0, import_jsx_runtime6.jsx)("h4", { children: task.subject }), (0, import_jsx_runtime6.jsx)("div", { className: ActivityPanel_default.taskPopMeta, children: `${task.id} \xB7 ${t(statusKey)}${task.round !== void 0 && task.round > 0 ? ` \xB7 R${task.round}` : ""}` }), task.description !== "" && (0, import_jsx_runtime6.jsx)("p", { className: ActivityPanel_default.taskPopDesc, children: task.description }), (0, import_jsx_runtime6.jsxs)("div", { className: ActivityPanel_default.taskPopRow, children: [(0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.taskPopKey, children: t("pop.assignee") }), (0, import_jsx_runtime6.jsx)("span", { children: task.assignee === "" ? t("task.assignee.shared") : task.assignee === "captain" ? t("task.assignee.captain") : task.assignee })] }), (0, import_jsx_runtime6.jsxs)("div", { className: ActivityPanel_default.taskPopRow, children: [(0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.taskPopKey, children: t("pop.deps") }), (0, import_jsx_runtime6.jsx)("span", { children: task.dependencies.length > 0 ? task.dependencies.join(", ") : "\u2014" })] }), task.progressLatest !== void 0 && (0, import_jsx_runtime6.jsxs)("div", { className: ActivityPanel_default.taskPopRow, children: [(0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.taskPopKey, children: t("pop.latest") }), (0, import_jsx_runtime6.jsx)("span", { children: task.progressLatest })] }), typeof task.elapsedMs === "number" && (0, import_jsx_runtime6.jsxs)("div", { className: ActivityPanel_default.taskPopRow, children: [(0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.taskPopKey, children: t("pop.elapsed") }), (0, import_jsx_runtime6.jsx)("span", { children: formatElapsed(task.elapsedMs) })] })] }), document.body);
}
function TimelineStream({ team, t, openMember, readOnly, filter, decomposing, focusTaskId, onFocusHandled }) {
  const [olderShown, setOlderShown] = (0, import_react4.useState)(false);
  const [pop, setPop] = (0, import_react4.useState)(void 0);
  const rowRefs = (0, import_react4.useRef)(/* @__PURE__ */ new Map());
  const entries = (0, import_react4.useMemo)(() => buildStreamEntries(team.operations, team.captainInbox), [team.operations, team.captainInbox]);
  const tasksById = (0, import_react4.useMemo)(() => new Map(team.tasks.map((task) => [task.id, task])), [team.tasks]);
  const filtered = (0, import_react4.useMemo)(() => applyStreamFilter(entries, filter), [entries, filter]);
  const folded = !olderShown && sameFilter(filter, "all") && filtered.length > FRESH_ROW_LIMIT;
  const visible = folded ? filtered.slice(0, FRESH_ROW_LIMIT) : filtered;
  (0, import_react4.useEffect)(() => {
    if (focusTaskId === void 0)
      return;
    setOlderShown(true);
    const row = rowRefs.current.get(`anchor-${focusTaskId}`);
    row?.scrollIntoView({ behavior: "smooth", block: "center" });
    onFocusHandled?.();
  }, [focusTaskId, onFocusHandled]);
  const openTaskCard = (task, anchor) => {
    if (readOnly)
      return;
    setPop({ task, anchor });
  };
  const openActor = (name) => {
    const member = team.members.find((candidate) => candidate.name === name);
    if (member === void 0 || member.id === "")
      return false;
    openMember(team.captainSessionId, member.id);
    return true;
  };
  if (decomposing) {
    return (0, import_jsx_runtime6.jsx)("div", { className: ActivityPanel_default.stream, role: "status", "aria-label": t("task.decomposing"), children: [86, 64, 78, 58].map((width, index) => (0, import_jsx_runtime6.jsxs)("div", { className: ActivityPanel_default.streamRow, children: [(0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.streamTime, children: "--:--" }), (0, import_jsx_runtime6.jsx)("div", { className: ActivityPanel_default.streamBody, children: (0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.skeletonRow, style: { width: `${width}%` } }) })] }, index)) });
  }
  if (filtered.length === 0) {
    return (0, import_jsx_runtime6.jsx)("div", { className: ActivityPanel_default.stream, children: (0, import_jsx_runtime6.jsx)("p", { className: ActivityPanel_default.streamEmpty, children: entries.length === 0 ? t("stream.empty") : t("stream.count", { shown: 0, total: entries.length }) }) });
  }
  let prevTs;
  return (0, import_jsx_runtime6.jsxs)("div", { className: ActivityPanel_default.stream, role: "feed", "aria-label": t("ticker.aria"), children: [visible.map((entry, index) => {
    const dayBreak = prevTs !== void 0 && formatDay(prevTs) !== formatDay(entry.ts);
    prevTs = entry.ts;
    const kind = rowKind(entry);
    const actor = entry.kind === "inbox" ? entry.message?.from ?? "" : entry.op?.actor ?? "";
    const verb = entry.kind === "op" && entry.op !== void 0 ? operationVerb(t, entry.op.action) : "";
    const taskId = entry.op?.taskId;
    const anchorTask = entry.anchor && taskId !== void 0 ? tasksById.get(taskId) : void 0;
    const member = team.members.find((candidate) => candidate.name === actor);
    const openable = member !== void 0 && member.id !== "" && member.status !== "removed";
    const last = index === visible.length - 1;
    return (0, import_jsx_runtime6.jsxs)("div", { children: [dayBreak && (0, import_jsx_runtime6.jsx)("div", { className: ActivityPanel_default.daysep, role: "separator", children: formatDay(entry.ts) }), (0, import_jsx_runtime6.jsxs)("div", { ref: (node) => {
      if (anchorTask !== void 0 && node !== null)
        rowRefs.current.set(`anchor-${anchorTask.id}`, node);
    }, className: ActivityPanel_default.streamRow, "data-kind": kind, "data-flight": entry.kind === "op" && IN_FLIGHT.has(entry.op?.action ?? "") || void 0, children: [(0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.streamTime, children: formatClock(entry.ts) }), (0, import_jsx_runtime6.jsxs)("div", { className: ActivityPanel_default.streamBody, children: [(0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.streamWho, style: { "--tx-ink": memberInk(actor) }, children: openable ? (0, import_jsx_runtime6.jsx)("button", { type: "button", className: ActivityPanel_default.streamWhoBtn, onClick: () => {
      openActor(actor);
    }, title: t("member.openSession"), children: actor }) : actor }), entry.kind === "inbox" ? (0, import_jsx_runtime6.jsxs)("span", { className: ActivityPanel_default.msg, children: [(0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.msgTag, children: t("stream.from") }), (0, import_jsx_runtime6.jsx)(RichText, { text: entry.message?.content ?? "", className: ActivityPanel_default.msgRich })] }) : (0, import_jsx_runtime6.jsxs)("span", { className: ActivityPanel_default.streamText, children: [(0, import_jsx_runtime6.jsx)("b", { children: verb }), taskId !== void 0 && (0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.streamTaskId, children: taskId }), entry.count > 1 && (0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.streamMerge, children: `\xD7${entry.count}` }), entry.op?.detail !== void 0 && (0, import_jsx_runtime6.jsx)("span", { className: ActivityPanel_default.streamDetail, children: entry.op.detail })] }), anchorTask !== void 0 && (0, import_jsx_runtime6.jsx)(TaskStreamCard, { task: anchorTask, t, onOpen: openTaskCard })] })] }), last && folded && (0, import_jsx_runtime6.jsx)("button", { type: "button", className: ActivityPanel_default.older, onClick: () => {
      setOlderShown(true);
    }, children: t("stream.older") })] }, entry.key);
  }), pop !== void 0 && (0, import_jsx_runtime6.jsx)(TaskPopover, { task: pop.task, anchor: pop.anchor, t, onClose: () => {
    setPop(void 0);
  } })] });
}

// .lib-staging/client/team-card.js
var TAB_INDEX = {
  tasks: 0,
  roster: 1,
  timeline: 2
};
function sumTokens(members) {
  let total;
  for (const member of members) {
    if (member.usage === void 0)
      continue;
    total = (total ?? 0) + member.usage.inputTokens + member.usage.outputTokens;
  }
  return total;
}
function taskTone(task) {
  if (task.state === "blocked")
    return "blocked";
  if (task.status === "in_progress" || task.status === "claimed")
    return "running";
  if (task.status === "completed")
    return "done";
  if (task.status === "failed")
    return "failed";
  return "pending";
}
function TeamCard({ team, t, openMember, readOnly = false, onSaved }) {
  const [activeTab, setActiveTab] = (0, import_react5.useState)("tasks");
  const [selectedTaskId, setSelectedTaskId] = (0, import_react5.useState)(() => team.tasks[0]?.id);
  const [expandedTaskId, setExpandedTaskId] = (0, import_react5.useState)(void 0);
  const [editorOpen, setEditorOpen] = (0, import_react5.useState)(false);
  const [stopArmed, setStopArmed] = (0, import_react5.useState)(false);
  const [stopping, setStopping] = (0, import_react5.useState)(false);
  const [stopError, setStopError] = (0, import_react5.useState)(void 0);
  const [pausingMember, setPausingMember] = (0, import_react5.useState)(void 0);
  const [filter, setFilter] = (0, import_react5.useState)("all");
  const [focusTaskId, setFocusTaskId] = (0, import_react5.useState)(void 0);
  const liveMemberIds = (0, import_react5.useMemo)(() => readOnly ? [] : team.members.map((m) => m.id).filter((id) => id !== ""), [team.members, readOnly]);
  const beats = useLiveBeats(liveMemberIds);
  const counts = (0, import_react5.useMemo)(() => countTasks(team.tasks), [team.tasks]);
  const pctDone = counts.denom > 0 ? Math.round(counts.completed / counts.denom * 100) : 0;
  const activeMembers = (0, import_react5.useMemo)(() => team.members.filter((m) => {
    const act = beatActivity(m.activity, beats[m.id]);
    return act === "working" || m.status === "working";
  }).length, [team.members, beats]);
  const totalTokens = (0, import_react5.useMemo)(() => sumTokens(team.members), [team.members]);
  const entries = (0, import_react5.useMemo)(() => buildStreamEntries(team.operations, team.captainInbox), [team.operations, team.captainInbox]);
  const filteredCount = (0, import_react5.useMemo)(() => applyStreamFilter(entries, filter).length, [entries, filter]);
  const isStaged = team.phase === "staged";
  const isHalted = team.halted === true;
  const phaseTone = readOnly ? "archive" : isHalted ? "halted" : isStaged ? "staged" : "running";
  const phaseLabel = readOnly ? t("card.phase.deleted") : isHalted ? t("team.halted") : isStaged ? t("team.phase.staged") : t("team.phase.running");
  const handleStop = async () => {
    setStopping(true);
    setStopError(void 0);
    try {
      await haltTeam(team.captainSessionId, team.teamId);
      setStopArmed(false);
      onSaved();
    } catch (cause) {
      setStopError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setStopping(false);
    }
  };
  const handlePause = async (memberName) => {
    setPausingMember(memberName);
    try {
      await pauseMember(team.captainSessionId, team.teamId, memberName);
      onSaved();
    } catch {
    } finally {
      setPausingMember(void 0);
    }
  };
  const focusDagTask = (id) => {
    setActiveTab("tasks");
    setSelectedTaskId(id);
    setExpandedTaskId(id);
  };
  const unfinishedCount = team.tasks.filter((task) => task.status !== "completed" && task.status !== "cancelled").length;
  return (0, import_jsx_runtime7.jsxs)("section", { className: ActivityPanel_default.v1Card, "data-phase": phaseTone, children: [(0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1Hero, children: [(0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1HeroTop, children: [(0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1HeroMeta, children: [(0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1PhaseBadge, "data-tone": phaseTone, children: phaseLabel }), (0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1Workspace, children: team.workspace })] }), !readOnly && !isStaged && !isHalted && (0, import_jsx_runtime7.jsx)("div", { className: ActivityPanel_default.v1StopWrap, children: stopArmed ? (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [(0, import_jsx_runtime7.jsx)("button", { type: "button", className: ActivityPanel_default.stopCancel, disabled: stopping, onClick: () => {
    setStopArmed(false);
    setStopError(void 0);
  }, children: t("team.stopCancel") }), (0, import_jsx_runtime7.jsx)("button", { type: "button", className: ActivityPanel_default.stopConfirm, disabled: stopping, title: t("team.stopDescription", { tasks: unfinishedCount, members: activeMembers }), onClick: () => {
    void handleStop();
  }, children: stopping ? t("team.stopping") : t("team.stopConfirm") })] }) : (0, import_jsx_runtime7.jsx)("button", { type: "button", className: ActivityPanel_default.v1StopBtn, onClick: () => {
    setStopArmed(true);
    setStopError(void 0);
  }, children: t("team.stop") }) })] }), (0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1HeadingGroup, children: [(0, import_jsx_runtime7.jsx)("h3", { className: ActivityPanel_default.v1Title, children: team.name }), team.description !== void 0 && team.description !== "" && (0, import_jsx_runtime7.jsx)("p", { className: ActivityPanel_default.v1Desc, children: team.description })] }), stopError !== void 0 && (0, import_jsx_runtime7.jsx)("p", { className: ActivityPanel_default.planError, children: t("team.stopFailed", { message: stopError }) }), (0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1Instrument, children: [(0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1PctBlock, children: [(0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1PctVal, children: `${pctDone}%` }), (0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1PctSub, children: `${counts.completed} / ${counts.denom}` })] }), (0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1ReadoutGrid, children: [(0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1ReadoutCol, children: [(0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1ReadoutVal, children: `${activeMembers}/${team.members.length}` }), (0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1ReadoutLabel, children: t("v1.kpi.active") })] }), (0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1ReadoutCol, children: [(0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1ReadoutVal, children: totalTokens !== void 0 ? formatTokens(totalTokens) : "\u2014" }), (0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1ReadoutLabel, children: t("v1.kpi.tokens") })] }), (0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1ReadoutCol, children: [(0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1ReadoutVal, children: String(team.messageCount) }), (0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1ReadoutLabel, children: t("v1.kpi.unread") })] })] })] }), team.tasks.length > 0 ? (0, import_jsx_runtime7.jsx)("div", { className: ActivityPanel_default.v1SlotBar, role: "group", "aria-label": t("v1.tab.tasks"), children: team.tasks.map((task) => {
    const tone = taskTone(task);
    const selected = selectedTaskId === task.id;
    return (0, import_jsx_runtime7.jsx)("button", { type: "button", className: ActivityPanel_default.v1SlotSeg, "data-tone": tone, "data-selected": selected || void 0, title: `${task.id.toUpperCase()} ${task.subject}`, "aria-label": `${task.id.toUpperCase()} ${task.subject}`, onClick: () => {
      focusDagTask(task.id);
    } }, task.id);
  }) }) : (0, import_jsx_runtime7.jsx)("div", { className: ActivityPanel_default.v1ProgressTrack, "aria-hidden": true }), (0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1PillRow, children: [team.memoryHintsCount !== void 0 && team.memoryHintsCount > 0 && (0, import_jsx_runtime7.jsxs)("span", { className: ActivityPanel_default.v1MemoryPill, "data-testid": "memory-hints", children: [(0, import_jsx_runtime7.jsxs)("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", "aria-hidden": true, children: [(0, import_jsx_runtime7.jsx)("circle", { cx: "12", cy: "12", r: "3" }), (0, import_jsx_runtime7.jsx)("path", { d: "M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3" })] }), (0, import_jsx_runtime7.jsx)("span", { children: `${t("team.memoryHints")} ${team.memoryHintsCount}` })] }), team.members.map((member) => {
    const ink = memberInk(member.name);
    return (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: ActivityPanel_default.v1MemberPill, style: { "--tx-ink": ink }, onClick: () => {
      setActiveTab("roster");
    }, title: `${member.name} ${member.role}`, children: [(0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1MemberDot, "aria-hidden": true }), (0, import_jsx_runtime7.jsx)("span", { children: member.name }), member.context === "fork" && (0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1CtxTag, children: "fork" })] }, member.id !== "" ? member.id : member.name);
  })] }), isStaged && !readOnly && (0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1ActionZone, children: [(0, import_jsx_runtime7.jsx)(PlanReviewBar, { team, t }), (0, import_jsx_runtime7.jsx)("button", { type: "button", className: ActivityPanel_default.v1EditorToggle, onClick: () => {
    setEditorOpen((prev) => !prev);
  }, "aria-expanded": editorOpen, children: editorOpen ? t("v1.plan.closeEdit") : t("v1.plan.edit") }), editorOpen && (0, import_jsx_runtime7.jsx)(StagedPlanEditor, { team, t, onSaved })] }), isHalted && (0, import_jsx_runtime7.jsx)("div", { className: ActivityPanel_default.v1HaltBanner, role: "status", children: t("team.halted") })] }), (0, import_jsx_runtime7.jsx)("div", { className: ActivityPanel_default.v1TabWrap, children: (0, import_jsx_runtime7.jsxs)("nav", { className: ActivityPanel_default.v1TabBar, role: "tablist", "aria-label": team.name, style: { "--tx-tab-idx": TAB_INDEX[activeTab] }, children: [(0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1TabThumb, "aria-hidden": true }), [
    { id: "tasks", label: t("v1.tab.tasks"), count: team.tasks.length },
    { id: "roster", label: t("v1.tab.roster"), count: team.members.length },
    { id: "timeline", label: t("v1.tab.timeline"), count: entries.length }
  ].map((tab) => {
    const active = activeTab === tab.id;
    return (0, import_jsx_runtime7.jsxs)("button", { type: "button", role: "tab", "aria-selected": active, className: ActivityPanel_default.v1TabBtn, onClick: () => {
      setActiveTab(tab.id);
    }, children: [(0, import_jsx_runtime7.jsx)("span", { children: tab.label }), (0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1TabCount, children: tab.count })] }, tab.id);
  })] }) }), activeTab === "tasks" && (0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1TabBody, role: "tabpanel", children: [team.tasks.length > 0 && (0, import_jsx_runtime7.jsx)(DagGraph, { tasks: team.tasks, selectedTaskId, onSelectTask: focusDagTask, t }), (0, import_jsx_runtime7.jsx)("div", { className: ActivityPanel_default.v1DividerList, children: team.tasks.map((task) => {
    const tone = taskTone(task);
    const selected = selectedTaskId === task.id;
    const expanded = expandedTaskId === task.id;
    const taskTok = task.usage !== void 0 ? formatTokens(task.usage.inputTokens + task.usage.outputTokens) : void 0;
    const elapsed = typeof task.elapsedMs === "number" ? formatElapsed(task.elapsedMs) : void 0;
    const statusKey = `task.status.${task.status}`;
    return (0, import_jsx_runtime7.jsxs)("article", { className: ActivityPanel_default.v1TaskRow, "data-tone": tone, "data-selected": selected || void 0, onClick: () => {
      setSelectedTaskId(task.id);
      setExpandedTaskId((prev) => prev === task.id ? void 0 : task.id);
    }, children: [(0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1TaskTop, children: [(0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1TaskTitleWrap, children: [(0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1TaskId, children: task.id.toUpperCase() }), (0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1TaskTitle, children: task.subject })] }), taskTok !== void 0 && (0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1TaskTok, children: taskTok })] }), (0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1TaskMeta, children: [(0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1StatusText, "data-tone": tone, children: t(statusKey) }), (0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1MetaPlain, children: task.assignee !== "" ? `@${task.assignee}` : t("task.assignee.shared") }), task.repairOf !== void 0 && task.repairOf !== "" && (0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1RepairTag, children: t("task.roundTitle", { round: task.round ?? 1 }) }), task.takenOverBy === "captain" && (0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1TakeoverTag, children: t("task.taken") }), task.dependencies.length > 0 && (0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1DepTag, children: `\u2190 ${task.dependencies.join(",")}` }), elapsed !== void 0 && (0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1TaskMetric, children: elapsed })] }), task.progressLatest !== void 0 && task.progressLatest !== "" && (0, import_jsx_runtime7.jsx)("div", { className: ActivityPanel_default.v1TaskHeartbeat, children: task.progressLatest }), expanded && task.description !== "" && (0, import_jsx_runtime7.jsx)("div", { className: ActivityPanel_default.v1TaskDesc, children: (0, import_jsx_runtime7.jsx)(RichText, { text: task.description }) })] }, task.id);
  }) })] }), activeTab === "roster" && (0, import_jsx_runtime7.jsx)("div", { className: ActivityPanel_default.v1DividerList, role: "tabpanel", children: team.members.map((member) => {
    const ink = memberInk(member.name);
    const sigil = memberSigil(member.name, member.role);
    const Icon = sigil !== void 0 ? ROLE_ICONS[sigil] : void 0;
    const liveAct = beatActivity(member.activity, beats[member.id]);
    const isWorking = liveAct === "working" || member.status === "working";
    const isPaused = member.status === "removed" || member.status === "idle" && isHalted;
    const stateTone = isPaused ? "warn" : isWorking ? "ok" : "idle";
    const stateText = isPaused ? t("team.halted") : isWorking ? t("member.state.working") : t("member.state.idle");
    const pct = member.total > 0 ? Math.round(member.done / member.total * 100) : 0;
    const memTokens = member.usage !== void 0 ? formatTokens(member.usage.inputTokens + member.usage.outputTokens) : void 0;
    return (0, import_jsx_runtime7.jsxs)("article", { className: ActivityPanel_default.v1RosterRow, style: { "--tx-ink": ink }, children: [(0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1RosterTop, children: [(0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1RosterIdentity, children: [(0, import_jsx_runtime7.jsx)("div", { className: ActivityPanel_default.v1Avatar, "aria-hidden": true, children: Icon !== void 0 ? (0, import_jsx_runtime7.jsx)(Icon, { size: 16, decorative: true }) : member.name.slice(0, 1).toUpperCase() }), (0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1RosterNames, children: [(0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1RosterNameRow, children: [(0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1RosterName, children: member.name }), member.role !== "" && (0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1RosterRole, children: member.role }), member.unread > 0 && (0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1UnreadBadge, children: member.unread })] }), (0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1RosterTags, children: [(0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1CtxTag, children: member.context ?? "fresh" }), (0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1StateText, "data-tone": stateTone, children: stateText })] })] })] }), (0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1RosterRight, children: [memTokens !== void 0 && (0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1RosterTok, children: memTokens }), (0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1RosterDone, children: t("member.progress", { done: member.done, total: member.total }) })] })] }), (0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1RosterProgressRow, children: [(0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1RosterTask, children: member.currentTask !== "" ? member.currentTask : member.model }), (0, import_jsx_runtime7.jsx)("div", { className: ActivityPanel_default.v1MiniTrack, "aria-hidden": true, children: (0, import_jsx_runtime7.jsx)("div", { className: ActivityPanel_default.v1ProgressMember, style: { width: `${pct}%` } }) })] }), !readOnly && (0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1RosterActions, children: [(0, import_jsx_runtime7.jsxs)("button", { type: "button", className: ActivityPanel_default.v1ActionBtn, disabled: pausingMember === member.name || member.status === "removed", onClick: () => {
      void handlePause(member.name);
    }, children: [(0, import_jsx_runtime7.jsxs)("svg", { width: "13", height: "13", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", "aria-hidden": true, children: [(0, import_jsx_runtime7.jsx)("rect", { x: "6", y: "4", width: "4", height: "16", rx: "1" }), (0, import_jsx_runtime7.jsx)("rect", { x: "14", y: "4", width: "4", height: "16", rx: "1" })] }), (0, import_jsx_runtime7.jsx)("span", { children: pausingMember === member.name ? "\u2026" : (t("member.pause").split("\uFF08")[0] ?? "").split(" (")[0] })] }), (0, import_jsx_runtime7.jsx)("button", { type: "button", className: ActivityPanel_default.v1ActionBtn, disabled: member.id === "", onClick: () => {
      openMember(team.captainSessionId, member.id);
    }, children: t("v1.member.openTrace") }), member.model !== "" && (0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.v1ModelTag, children: member.model })] })] }, member.id !== "" ? member.id : member.name);
  }) }), activeTab === "timeline" && (0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.v1TimelineWrap, role: "tabpanel", children: [(0, import_jsx_runtime7.jsxs)("div", { className: ActivityPanel_default.filters, role: "group", "aria-label": t("ticker.aria"), children: [(0, import_jsx_runtime7.jsx)("button", { type: "button", className: ActivityPanel_default.filterChip, "aria-pressed": filter === "all", onClick: () => {
    setFilter("all");
  }, children: t("stream.filter.all") }), (0, import_jsx_runtime7.jsx)("button", { type: "button", className: ActivityPanel_default.filterChip, "aria-pressed": filter === "task", onClick: () => {
    setFilter("task");
  }, children: t("stream.filter.task") }), (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: ActivityPanel_default.filterChip, "aria-pressed": filter === "msg", onClick: () => {
    setFilter("msg");
  }, children: [t("stream.filter.msg"), team.messageCount > 0 && (0, import_jsx_runtime7.jsx)("b", { className: ActivityPanel_default.filterUnread, children: team.messageCount })] }), typeof filter === "object" && (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: ActivityPanel_default.filterChip, "data-member": true, "aria-pressed": "true", onClick: () => {
    setFilter("all");
  }, children: [t("stream.filter.member", { name: filter.member }), (0, import_jsx_runtime7.jsx)("span", { "aria-hidden": true, children: " \u2715" })] }), (0, import_jsx_runtime7.jsx)("span", { className: ActivityPanel_default.filterCount, children: t("stream.count", { shown: filteredCount, total: entries.length }) })] }), (0, import_jsx_runtime7.jsx)(TimelineStream, { team, t, openMember, readOnly, filter, decomposing: !isStaged && team.tasks.length === 0, focusTaskId, onFocusHandled: () => {
    setFocusTaskId(void 0);
  } })] })] });
}

// .lib-staging/client/version.js
var TEAMSX_VERSION = true ? "2.0.0-alpha.5" : void 0;
function versionedTitle(translate, key) {
  if (TEAMSX_VERSION === void 0) {
    return translate(key === "tab" ? "tab.plain" : "panel.title.plain");
  }
  return translate(key, { version: TEAMSX_VERSION });
}

// .lib-staging/client/panel-body.js
function useTeamData(expanded, viewMode) {
  const [teams, setTeams] = (0, import_react6.useState)([]);
  const [error, setError] = (0, import_react6.useState)(void 0);
  const [stale, setStale] = (0, import_react6.useState)(false);
  const [busy, setBusy] = (0, import_react6.useState)(false);
  const [read, setRead] = (0, import_react6.useState)(false);
  const [tick, setTick] = (0, import_react6.useState)(0);
  (0, import_react6.useEffect)(() => {
    if (viewMode !== "live")
      return;
    return subscribeLiveTeams((state) => {
      setTeams(state.teams);
      setError(state.error);
      setStale(state.stale);
      setRead(state.read);
    }, { fast: expanded });
  }, [expanded, viewMode]);
  (0, import_react6.useEffect)(() => {
    if (viewMode !== "archive")
      return;
    let disposed = false;
    const load = async () => {
      try {
        const data = await fetchTeams("archive");
        if (disposed)
          return;
        setTeams((prev) => sameTeamsSnapshots(prev, data) ? prev : data);
        setRead(true);
        setError(void 0);
        setStale(false);
      } catch (cause) {
        if (disposed)
          return;
        setError(cause instanceof Error ? cause.message : String(cause));
        setStale(true);
      } finally {
        if (!disposed)
          setBusy(false);
      }
    };
    void load();
    return () => {
      disposed = true;
    };
  }, [viewMode, tick]);
  const reload = (0, import_react6.useCallback)(() => {
    setBusy(true);
    if (viewMode === "live") {
      void refreshLiveTeams().finally(() => {
        setBusy(false);
      });
      return;
    }
    setTick((value) => value + 1);
  }, [viewMode]);
  return { teams, error, stale, busy, read, reload };
}
function TeamsXPanelBody({ sessionId, t, openMember, onClose }) {
  const translate = (0, import_react6.useMemo)(() => makeT(t), [t]);
  const [viewMode, setViewMode] = (0, import_react6.useState)("live");
  const { teams, error, stale, busy, reload } = useTeamData(true, viewMode);
  const sessionTeams = (0, import_react6.useMemo)(() => teams.filter((team) => team.captainSessionId === sessionId || team.members.some((member) => member.id === sessionId)), [teams, sessionId]);
  return (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [(0, import_jsx_runtime8.jsxs)("header", { className: ActivityPanel_default.panelHeader, children: [(0, import_jsx_runtime8.jsxs)("h2", { className: ActivityPanel_default.panelTitle, children: [(0, import_jsx_runtime8.jsx)(TeamsXLogo, { size: 18, decorative: true }), " ", versionedTitle(translate, "panel.title")] }), (0, import_jsx_runtime8.jsxs)("div", { className: ActivityPanel_default.panelActions, children: [(0, import_jsx_runtime8.jsxs)("div", { className: ActivityPanel_default.modeToggle, role: "radiogroup", "aria-label": translate("panel.live"), children: [(0, import_jsx_runtime8.jsx)("button", { type: "button", className: `${ActivityPanel_default.modeOption} ${viewMode === "live" ? ActivityPanel_default.modeActive : ""}`, onClick: () => {
    setViewMode("live");
  }, "aria-pressed": viewMode === "live", children: translate("panel.live") }), (0, import_jsx_runtime8.jsx)("button", { type: "button", className: `${ActivityPanel_default.modeOption} ${viewMode === "archive" ? ActivityPanel_default.modeActive : ""}`, onClick: () => {
    setViewMode("archive");
  }, "aria-pressed": viewMode === "archive", children: translate("panel.archived") })] }), (0, import_jsx_runtime8.jsx)("button", { type: "button", className: ActivityPanel_default.refreshButton, onClick: reload, "data-loading": busy === true || void 0, "aria-label": translate("panel.refresh"), title: translate("panel.refresh"), children: (0, import_jsx_runtime8.jsx)(GlyphRefresh, { size: 13, className: busy === true ? ActivityPanel_default.animSpin : void 0, decorative: true }) }), onClose !== void 0 && (0, import_jsx_runtime8.jsx)("button", { type: "button", className: ActivityPanel_default.refreshButton, onClick: onClose, "aria-label": translate("panel.close"), title: translate("panel.close"), children: (0, import_jsx_runtime8.jsx)(GlyphClose, { size: 13, decorative: true }) })] })] }), error !== void 0 && sessionTeams.length > 0 && (0, import_jsx_runtime8.jsxs)("div", { className: ActivityPanel_default.staleNote, role: "status", children: [(0, import_jsx_runtime8.jsx)("span", { children: translate("panel.stale") }), (0, import_jsx_runtime8.jsx)("button", { type: "button", className: ActivityPanel_default.staleRetry, onClick: reload, children: translate("panel.refresh") })] }), error !== void 0 && sessionTeams.length === 0 && (0, import_jsx_runtime8.jsxs)("div", { className: ActivityPanel_default.errorBox, children: [(0, import_jsx_runtime8.jsx)("p", { className: ActivityPanel_default.panelError, children: translate("panel.error", { message: error }) }), (0, import_jsx_runtime8.jsx)("button", { type: "button", className: ActivityPanel_default.retryButton, onClick: reload, children: translate("panel.refresh") })] }), error === void 0 && sessionTeams.length === 0 && (0, import_jsx_runtime8.jsxs)("div", { className: ActivityPanel_default.emptyState, children: [(0, import_jsx_runtime8.jsx)(TeamsXLogo, { size: 48, className: ActivityPanel_default.emptyLogo }), (0, import_jsx_runtime8.jsx)("p", { className: ActivityPanel_default.panelEmpty, children: translate("panel.empty") })] }), (0, import_jsx_runtime8.jsx)("div", { className: ActivityPanel_default.teamList, children: sessionTeams.map((team) => (0, import_jsx_runtime8.jsx)(TeamCard, { team, t: translate, openMember, readOnly: viewMode === "archive", onSaved: reload }, `${team.workspace}/${team.teamId}`)) })] });
}

// .lib-staging/client/sheet-visibility.js
var listeners = /* @__PURE__ */ new Set();
var sheetOpen = false;
function setSheetOpen(open) {
  if (sheetOpen === open)
    return;
  sheetOpen = open;
  for (const listener of listeners)
    listener(open);
}
function onSheetOpen(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function isSheetOpen() {
  return sheetOpen;
}

// .lib-staging/client/open-request.js
var listeners2 = /* @__PURE__ */ new Set();
var unclaimedListeners = /* @__PURE__ */ new Set();
function requestTeamsXPanel(sessionId) {
  let claimed = false;
  for (const listener of [...listeners2]) {
    if (listener(sessionId) === true)
      claimed = true;
  }
  if (!claimed) {
    for (const listener of [...unclaimedListeners])
      listener(sessionId);
  }
  return claimed;
}
function onTeamsXPanelRequest(listener) {
  listeners2.add(listener);
  return () => {
    listeners2.delete(listener);
  };
}
function onTeamsXPanelUnclaimed(listener) {
  unclaimedListeners.add(listener);
  return () => {
    unclaimedListeners.delete(listener);
  };
}

// .lib-staging/client/ActivityPanel.js
function useIsNarrow() {
  const [isNarrow, setIsNarrow] = (0, import_react7.useState)(() => window.matchMedia("(max-width: 768px)").matches);
  (0, import_react7.useEffect)(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const onChange = (e) => {
      setIsNarrow(e.matches);
    };
    mq.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
    };
  }, []);
  return isNarrow;
}
function usePanelPlacement(badgeRef, panelRef, expanded) {
  const [pos, setPos] = (0, import_react7.useState)({ top: 96, left: 96 });
  (0, import_react7.useEffect)(() => {
    if (!expanded)
      return;
    const place = () => {
      const badge = badgeRef.current;
      if (badge === null)
        return;
      const rect = badge.getBoundingClientRect();
      const maxH = Math.min(window.innerHeight * 0.72, 640);
      const top = Math.max(8, Math.min(rect.bottom + 8, window.innerHeight - maxH - 8));
      const width = panelRef.current?.getBoundingClientRect().width || 420;
      const left = Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8));
      setPos((prev) => prev.top === top && prev.left === left ? prev : { top, left });
    };
    place();
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("resize", place);
    };
  }, [badgeRef, panelRef, expanded]);
  return pos;
}
function ActivityPanel({ sessionId, t, openMember, openSidebar }) {
  const translate = (0, import_react7.useMemo)(() => makeT(t), [t]);
  const [expanded, setExpanded] = (0, import_react7.useState)(false);
  const [hasArchived, setHasArchived] = (0, import_react7.useState)(false);
  const badgeRef = (0, import_react7.useRef)(null);
  const panelRef = (0, import_react7.useRef)(null);
  const teamsArmedRef = (0, import_react7.useRef)(false);
  const knownTeamsRef = (0, import_react7.useRef)(0);
  const isNarrow = useIsNarrow();
  (0, import_react7.useEffect)(() => onTeamsXPanelRequest((target) => {
    if (target === sessionId) {
      if (isNarrow || openSidebar?.() !== true) {
        setExpanded(true);
      }
      return true;
    }
    return false;
  }), [sessionId, isNarrow, openSidebar]);
  const { teams, error, read } = useTeamData(false, "live");
  (0, import_react7.useEffect)(() => {
    if (hasArchived)
      return;
    void fetchTeams("archive").then((data) => {
      const matches = data.some((team) => team.captainSessionId === sessionId || team.members.some((member) => member.id === sessionId));
      if (matches)
        setHasArchived(true);
    }).catch(() => {
    });
  }, [sessionId, hasArchived]);
  const sessionTeams = (0, import_react7.useMemo)(() => teams.filter((team) => team.captainSessionId === sessionId || team.members.some((member) => member.id === sessionId)), [teams, sessionId]);
  (0, import_react7.useEffect)(() => {
    if (!read)
      return;
    const known = knownTeamsRef.current;
    if (!teamsArmedRef.current) {
      teamsArmedRef.current = true;
      knownTeamsRef.current = sessionTeams.length;
      return;
    }
    knownTeamsRef.current = sessionTeams.length;
    if (known > 0 || sessionTeams.length === 0)
      return;
    openSidebar?.();
  }, [read, sessionTeams, openSidebar]);
  const workingCount = sessionTeams.reduce((count, team) => count + team.members.filter((member) => member.activity === "working").length, 0);
  const runningTasks = sessionTeams.reduce((count, team) => count + team.tasks.filter((task) => task.status === "claimed" || task.status === "in_progress").length, 0);
  const placement = usePanelPlacement(badgeRef, panelRef, expanded && !isNarrow);
  (0, import_react7.useEffect)(() => {
    if (!expanded)
      return;
    const onPointerDown = (event) => {
      const target = event.target;
      if (target === null)
        return;
      if (panelRef.current?.contains(target) === true)
        return;
      if (badgeRef.current?.contains(target) === true)
        return;
      setExpanded(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [expanded]);
  (0, import_react7.useEffect)(() => {
    if (!expanded)
      return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setExpanded(false);
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [expanded]);
  (0, import_react7.useEffect)(() => {
    if (!isNarrow)
      return;
    setSheetOpen(expanded);
    return () => {
      setSheetOpen(false);
    };
  }, [expanded, isNarrow]);
  if (sessionTeams.length === 0 && !hasArchived && error === void 0 && !expanded)
    return null;
  const badgeLabel = workingCount > 0 ? `${translate("panel.aria")} (${workingCount})` : translate("panel.aria");
  const title = versionedTitle(translate, "panel.title");
  const badgeDetail = runningTasks > 0 ? `${title} \xB7 ${translate("task.status.in_progress")} ${runningTasks}` : workingCount > 0 ? `${title} \xB7 ${t("member.state.working")} ${workingCount}` : title;
  const badge = (0, import_jsx_runtime9.jsxs)("button", { type: "button", ref: badgeRef, className: ActivityPanel_default.badgeFab, "data-expanded": expanded === true || void 0, "data-busy": runningTasks > 0 || void 0, onClick: () => {
    if (expanded) {
      setExpanded(false);
      return;
    }
    if (!isNarrow && openSidebar?.() === true)
      return;
    setExpanded(true);
  }, "aria-label": badgeLabel, "aria-expanded": expanded === true || void 0, title: badgeDetail, children: [(0, import_jsx_runtime9.jsx)(TeamsXLogo, { size: 16, decorative: true }), workingCount > 0 && (0, import_jsx_runtime9.jsx)("span", { className: ActivityPanel_default.badgeFabBusy, "aria-hidden": true })] });
  if (!expanded)
    return badge;
  return (0, import_jsx_runtime9.jsxs)(import_jsx_runtime9.Fragment, { children: [badge, (0, import_react_dom2.createPortal)((0, import_jsx_runtime9.jsx)("div", { className: isNarrow ? ActivityPanel_default.panelSheet : ActivityPanel_default.panelWindow, ref: panelRef, style: isNarrow ? void 0 : {
    top: `${placement.top}px`,
    left: `${placement.left}px`
  }, role: "region", "aria-label": translate("panel.aria"), children: (0, import_jsx_runtime9.jsx)(TeamsXPanelBody, { sessionId, t, openMember, onClose: () => {
    setExpanded(false);
  } }) }), document.body)] });
}

// .lib-staging/client/panel-hosts.js
var import_jsx_runtime10 = require("react/jsx-runtime");
var import_react8 = require("react");

// .lib-staging/client/locales.js
var TEAMSX_LOCALE_NAMESPACE = "teamsX";
var zh = {
  "panel.aria": "TeamsX \u6D3B\u52A8\u9762\u677F",
  "panel.title": "TeamsX \u56E2\u961F\u6D3B\u52A8 v{version}",
  "panel.title.plain": "TeamsX \u56E2\u961F\u6D3B\u52A8",
  "panel.empty": '\u6682\u65E0\u56E2\u961F\u6D3B\u52A8\uFF0C\u5728\u4F1A\u8BDD\u4E2D\u8BF4"\u7528 TeamsX \u505A X"\u5373\u53EF\u7EC4\u5EFA\u56E2\u961F',
  "panel.refresh": "\u5237\u65B0",
  "panel.close": "\u5173\u95ED\u9762\u677F",
  "panel.live": "\u5B9E\u65F6",
  "panel.archived": "\u5386\u53F2",
  "panel.error": "\u52A0\u8F7D\u56E2\u961F\u72B6\u6001\u5931\u8D25\uFF1A{message}",
  "panel.stale": "\u8FDE\u63A5\u65AD\u5F00\uFF0C\u663E\u793A\u7684\u662F\u6700\u540E\u4E00\u6B21\u6210\u529F\u7684\u6570\u636E",
  "tab": "TeamsX v{version}",
  "tab.plain": "TeamsX",
  "sidebar.guideDescription": "\u56E2\u961F\u6D3B\u52A8\uFF1A\u6210\u5458\u3001\u4EFB\u52A1\u4F9D\u8D56\u4E0E\u6536\u4EF6\u7BB1",
  "team.progressLabel": "\u5DF2\u5B8C\u6210",
  "team.phase.staged": "\u5F85\u5BA1\u6279",
  "team.phase.running": "\u8FD0\u884C\u4E2D",
  "team.halted": "\u5DF2\u505C\u6B62",
  "team.planReview.awaiting_review": "\u7B49\u5F85\u7528\u6237\u5BA1\u6279",
  "team.planReview.awaiting_feedback": "\u56DE\u5230\u5BF9\u8BDD\u4FEE\u6539\u8BA1\u5212",
  "team.members": "{count} \u540D\u6210\u5458",
  "team.tasks": "{count} \u9879\u4EFB\u52A1",
  "team.done": "{done}/{total} \u5DF2\u5B8C\u6210",
  "team.memoryHints": "\u8BB0\u5FC6\u63D0\u793A",
  "team.stop": "\u505C\u6B62\u56E2\u961F",
  "team.stopConfirm": "\u786E\u8BA4\u505C\u6B62",
  "team.stopCancel": "\u7EE7\u7EED\u8FD0\u884C",
  "team.stopTitle": '\u786E\u8BA4\u505C\u6B62"{team}"\uFF1F',
  "team.stopDescription": "\u5C06\u53D6\u6D88 {tasks} \u9879\u672A\u5B8C\u6210\u4EFB\u52A1\uFF0C\u5E76\u4E2D\u65AD {members} \u540D\u6210\u5458\u7684\u5F53\u524D\u56DE\u5408\u3002",
  "team.stopping": "\u6B63\u5728\u505C\u6B62\u2026",
  "team.stopFailed": "\u505C\u6B62\u5931\u8D25\uFF1A{message}",
  "plan.needsReview": "\u8BA1\u5212\u5F85\u5BA1\u6279\uFF1A\u786E\u8BA4\u65E0\u8BEF\u540E\u6279\u51C6\u8FD0\u884C\uFF0C\u6216\u56DE\u804A\u5929\u4FEE\u6539",
  "plan.approve": "\u6279\u51C6\u5E76\u8FD0\u884C",
  "plan.returnToChat": "\u56DE\u804A\u5929\u4FEE\u6539",
  "plan.discard": "\u653E\u5F03\u8BA1\u5212",
  "plan.discardConfirm": "\u786E\u8BA4\u653E\u5F03\uFF1F",
  "plan.notRunnable": "\u9700\u8981\u81F3\u5C11\u4E00\u540D\u6210\u5458\u548C\u4E00\u9879\u4EFB\u52A1\u624D\u80FD\u8FD0\u884C",
  "editor.open": "\u7F16\u8F91\u8BA1\u5212",
  "editor.members": "\u6210\u5458",
  "editor.tasks": "\u4EFB\u52A1",
  "editor.role": "\u89D2\u8272",
  "editor.provider": "Provider",
  "editor.model": "\u6A21\u578B",
  "editor.subject": "\u4E3B\u9898",
  "editor.assignee": "\u6307\u6D3E",
  "editor.deps": "\u4F9D\u8D56",
  "editor.depsHint": "\u591A\u4E2A\u4F9D\u8D56\u7528\u9017\u53F7\u5206\u9694",
  "editor.addTask": "+ \u6DFB\u52A0\u4EFB\u52A1",
  "editor.remove": "\u79FB\u9664",
  "editor.restore": "\u6062\u590D",
  "editor.save": "\u4FDD\u5B58\u4FEE\u6539",
  "editor.cancel": "\u653E\u5F03\u66F4\u6539",
  "editor.saving": "\u4FDD\u5B58\u4E2D\u2026",
  "editor.subjectRequired": "\u65B0\u4EFB\u52A1\u4E0E\u4FEE\u6539\u540E\u7684\u4EFB\u52A1\u5FC5\u987B\u6709\u975E\u7A7A\u4E3B\u9898",
  "card.phase.deleted": "\u5DF2\u5F52\u6863",
  "card.more": "\u8FD8\u6709 {count} \u9879\u4EFB\u52A1",
  "member.state.idle": "\u7A7A\u95F2",
  "member.state.working": "\u5DE5\u4F5C\u4E2D",
  "member.state.removed": "\u5DF2\u79FB\u9664",
  "member.state.unknown": "\u72B6\u6001\u672A\u77E5",
  "member.unread": "{count} \u6761\u672A\u8BFB",
  "member.progress": "{done}/{total}",
  "member.pause": "\u6682\u505C\u8BE5\u6210\u5458\uFF08\u5F53\u524D\u5C1D\u8BD5\u4FDD\u6301\u6302\u8D77\uFF0C\u53EF\u6062\u590D\uFF09",
  "member.openSession": "\u6253\u5F00\u8BE5\u6210\u5458\u7684\u4F1A\u8BDD\u8BB0\u5F55",
  "task.status.pending": "\u5F85\u6267\u884C",
  "task.status.claimed": "\u5DF2\u8BA4\u9886",
  "task.status.in_progress": "\u8FDB\u884C\u4E2D",
  "task.status.completed": "\u5DF2\u5B8C\u6210",
  "task.status.failed": "\u5931\u8D25",
  "task.status.cancelled": "\u5DF2\u53D6\u6D88",
  "task.visual.blocked": "\u88AB\u963B\u585E",
  "task.visual.open": "\u53EF\u6267\u884C",
  "task.visual.running": "\u8FDB\u884C\u4E2D",
  "task.visual.completed": "\u5DF2\u5B8C\u6210",
  "task.visual.failed": "\u5931\u8D25",
  "task.visual.cancelled": "\u5DF2\u53D6\u6D88",
  "task.kind.work": "\u5E38\u89C4",
  "task.kind.requirements": "\u9700\u6C42",
  "task.kind.implementation": "\u5B9E\u73B0",
  "task.kind.verification": "\u9A8C\u8BC1",
  "task.kind.review": "\u8BC4\u5BA1",
  "task.kind.repair": "\u4FEE\u590D",
  "task.kind.integration": "\u96C6\u6210",
  "task.assignee.shared": "\u5171\u4EAB\u6C60",
  "task.assignee.captain": "\u961F\u957F",
  "task.depth": "\u7B2C {depth} \u5C42",
  "task.decomposing": "\u961F\u957F\u6B63\u5728\u628A\u76EE\u6807\u62C6\u89E3\u6210\u4EFB\u52A1",
  "task.depsNote": "\u4F9D\u8D56 {deps}",
  "task.roundTitle": "\u7B2C {round} \u8F6E\u4FEE\u590D",
  "task.sourceTitle": "\u4FEE\u590D\u81EA {taskId}",
  "task.takenTitle": "\u961F\u957F\u5F71\u5B50\u63A5\u7BA1\u4E2D\uFF1A\u6210\u5458\u4FDD\u7559\u63D0\u4EA4\u6743",
  "task.taken": "\u961F\u957F\u63A5\u7BA1",
  "task.verdict.pass": "pass",
  "task.verdict.needs_revision": "\u5F85\u4FEE",
  "task.verdict.reject": "\u62D2\u7EDD",
  "task.elapsedTitle": "\u4EFB\u52A1\u603B\u8017\u65F6",
  "member.tokensTitle": "\u7D2F\u8BA1 token",
  "member.info": "\u6210\u5458\u8BE6\u60C5",
  "member.model": "\u6A21\u578B",
  "member.context": "\u4E0A\u4E0B\u6587",
  "member.context.fork": "\u7EE7\u627F\u4F1A\u8BDD",
  "ticker.aria": "\u6D3B\u52A8\u65F6\u95F4\u7EBF",
  "now.title": "\u6B63\u5728\u53D1\u751F",
  "now.hint": "\u70B9\u51FB\u53EA\u770B {name} \u7684\u52A8\u6001",
  "stream.filter.all": "\u5168\u90E8",
  "stream.filter.task": "\u4EFB\u52A1",
  "stream.filter.msg": "\u6D88\u606F",
  "stream.filter.member": "\u53EA\u770B {name}",
  "stream.count": "{shown}/{total} \u6761",
  "stream.older": "\u8F7D\u5165\u66F4\u65E9",
  "stream.empty": "\u8FD8\u6CA1\u6709\u52A8\u6001\uFF1A\u4EFB\u52A1\u6D3E\u53D1\u3001\u8FDB\u5EA6\u4E0A\u62A5\u4E0E\u6765\u4FE1\u90FD\u4F1A\u6309\u65F6\u95F4\u51FA\u73B0\u5728\u8FD9\u91CC",
  "stream.from": "\u6765\u4FE1",
  "wm.title": "\u4EFB\u52A1\u6C34\u4F4D",
  "wm.hint": "{status} \xB7 \u70B9\u51FB\u5728\u65F6\u95F4\u6D41\u4E2D\u5B9A\u4F4D",
  "card.readonly": "\u5386\u53F2\u5FEB\u7167 \xB7 \u53EA\u8BFB",
  "pop.latest": "\u6700\u65B0\u8FDB\u5EA6",
  "pop.assignee": "\u6267\u884C\u4EBA",
  "pop.deps": "\u4F9D\u8D56",
  "pop.elapsed": "\u8017\u65F6",
  "op.team-created": "\u5EFA\u961F",
  "op.member-added": "\u52A0\u6210\u5458",
  "op.member-removed": "\u79FB\u51FA\u6210\u5458",
  "op.task-created": "\u5EFA\u4EFB\u52A1",
  "op.plan-edited": "\u6539\u8BA1\u5212",
  "op.plan-feedback-requested": "\u9000\u56DE\u4FEE\u6539",
  "op.team-approved": "\u5BA1\u6279\u901A\u8FC7",
  "op.plan-discarded": "\u653E\u5F03\u8BA1\u5212",
  "op.team-halted": "\u505C\u6B62\u56E2\u961F",
  "op.team-resumed": "\u6062\u590D\u56E2\u961F",
  "op.team-deleted": "\u89E3\u6563\u5F52\u6863",
  "op.memory-recalled": "\u53EC\u56DE\u8BB0\u5FC6",
  "op.memory-promoted": "\u6C89\u6DC0\u8BB0\u5FC6",
  "op.task-dispatched": "\u6D3E\u53D1",
  "op.task-claimed": "\u8BA4\u9886",
  "op.task-progress": "\u4E0A\u62A5",
  "op.task-updated": "\u66F4\u65B0",
  "op.task-reassigned": "\u6539\u6D3E",
  "op.task-shadow-takeover": "\u5F71\u5B50\u63A5\u7BA1",
  "op.message-sent": "\u53D1\u4FE1",
  "op.dispatch-rolled-back": "\u6D3E\u53D1\u56DE\u6EDA",
  "op.repair-derived": "\u6D3E\u751F\u4FEE\u590D",
  "op.repair-cancelled": "\u4FEE\u590D\u53D6\u6D88",
  "op.repair-round-limit": "\u4FEE\u590D\u8F6E\u6B21\u8017\u5C3D",
  "op.repair-skip-duplicate": "\u4FEE\u590D\u53BB\u91CD",
  "op.stalled-orphan-requeued": "\u5B64\u513F\u56DE\u6536",
  "op.stranded-captain-task-requeued": "\u6401\u6D45\u56DE\u6536",
  "op.stall-parked-notify": "\u505C\u8F66\u505C\u6EDE\u63D0\u9192",
  "op.stall-running-notify": "\u8FD0\u884C\u505C\u6EDE\u63D0\u9192",
  "role.lead": "\u961F\u957F",
  "role.researcher": "\u7814\u7A76\u5458",
  "role.engineer": "\u5DE5\u7A0B\u5E08",
  "role.reviewer": "\u8BC4\u5BA1\u5458",
  "role.qa": "\u6D4B\u8BD5",
  "role.security": "\u5B89\u5168",
  "role.docs": "\u6587\u6863",
  "role.designer": "\u8BBE\u8BA1",
  "role.operator": "\u8FD0\u7EF4",
  "role.data": "\u6570\u636E",
  "command.panelUnavailable": "\u6CA1\u6709\u53EF\u54CD\u5E94\u7684 TeamsX \u9762\u677F \u2014 \u8BF7\u5148\u8FDB\u5165\u4E00\u4E2A\u4F1A\u8BDD\uFF0C\u518D\u6267\u884C /teamsx",
  "command.hintDismiss": "\u5173\u95ED\u63D0\u793A",
  "v1.tab.tasks": "\u4EFB\u52A1 DAG",
  "v1.tab.roster": "\u6210\u5458\u5E2D\u4F4D",
  "v1.tab.timeline": "\u65F6\u95F4\u7EBF",
  "v1.kpi.tasks": "\u4EFB\u52A1",
  "v1.kpi.active": "\u6D3B\u8DC3",
  "v1.kpi.tokens": "Token",
  "v1.kpi.unread": "\u672A\u8BFB",
  "v1.dag.dep": "\u4F9D\u8D56",
  "v1.dag.repair": "\u8FD4\u4FEE\u56DE\u8DEF",
  "v1.dag.hint": "\u70B9\u51FB\u8282\u70B9\u5B9A\u4F4D\u4EFB\u52A1",
  "v1.member.openTrace": "\u67E5\u770B\u8F68\u8FF9",
  "v1.plan.edit": "\u7F16\u8F91\u8BA1\u5212",
  "v1.plan.closeEdit": "\u6536\u8D77\u7F16\u8F91"
};
var en = {
  "panel.aria": "TeamsX activity panel",
  "panel.title": "TeamsX team activity v{version}",
  "panel.title.plain": "TeamsX team activity",
  "panel.empty": 'No team activity yet. Say "use TeamsX to do X" in a session to assemble a team',
  "panel.refresh": "Refresh",
  "panel.close": "Close panel",
  "panel.live": "Live",
  "panel.archived": "Archive",
  "panel.error": "Failed to load team state: {message}",
  "panel.stale": "Connection lost \u2014 showing the last successful data",
  "tab": "TeamsX v{version}",
  "tab.plain": "TeamsX",
  "sidebar.guideDescription": "Team activity: members, task dependencies, and mailboxes",
  "team.progressLabel": "done",
  "team.phase.staged": "Awaiting approval",
  "team.phase.running": "Running",
  "team.halted": "Halted",
  "team.planReview.awaiting_review": "Waiting for user approval",
  "team.planReview.awaiting_feedback": "Returned to chat for revision",
  "team.members": "{count} members",
  "team.tasks": "{count} tasks",
  "team.done": "{done}/{total} completed",
  "team.memoryHints": "MemoryX",
  "team.stop": "Stop team",
  "team.stopConfirm": "Confirm stop",
  "team.stopCancel": "Keep running",
  "team.stopTitle": 'Stop "{team}"?',
  "team.stopDescription": "This cancels {tasks} unfinished tasks and interrupts {members} member turns.",
  "team.stopping": "Stopping\u2026",
  "team.stopFailed": "Stop failed: {message}",
  "plan.needsReview": "Plan awaiting review. Approve to run, or return to chat to revise",
  "plan.approve": "Approve & run",
  "plan.returnToChat": "Return to chat",
  "plan.discard": "Discard plan",
  "plan.discardConfirm": "Discard for sure?",
  "plan.notRunnable": "At least one member and one task are required to run",
  "editor.open": "Edit plan",
  "editor.members": "Members",
  "editor.tasks": "Tasks",
  "editor.role": "Role",
  "editor.provider": "Provider",
  "editor.model": "Model",
  "editor.subject": "Subject",
  "editor.assignee": "Assignee",
  "editor.deps": "Dependencies",
  "editor.depsHint": "Comma-separated task ids",
  "editor.addTask": "+ Add task",
  "editor.remove": "Remove",
  "editor.restore": "Restore",
  "editor.save": "Save changes",
  "editor.cancel": "Discard changes",
  "editor.saving": "Saving\u2026",
  "editor.subjectRequired": "New and edited tasks need a non-empty subject",
  "card.phase.deleted": "Archived",
  "card.more": "{count} more tasks",
  "member.state.idle": "Idle",
  "member.state.working": "Working",
  "member.state.removed": "Removed",
  "member.state.unknown": "Unknown",
  "member.unread": "{count} unread",
  "member.progress": "{done}/{total}",
  "member.pause": "Pause member (the open attempt stays parked)",
  "member.openSession": "Open this member's transcript",
  "task.status.pending": "Pending",
  "task.status.claimed": "Claimed",
  "task.status.in_progress": "In progress",
  "task.status.completed": "Completed",
  "task.status.failed": "Failed",
  "task.status.cancelled": "Cancelled",
  "task.visual.blocked": "Blocked",
  "task.visual.open": "Ready",
  "task.visual.running": "Running",
  "task.visual.completed": "Completed",
  "task.visual.failed": "Failed",
  "task.visual.cancelled": "Cancelled",
  "task.kind.work": "Work",
  "task.kind.requirements": "Requirements",
  "task.kind.implementation": "Implementation",
  "task.kind.verification": "Verification",
  "task.kind.review": "Review",
  "task.kind.repair": "Repair",
  "task.kind.integration": "Integration",
  "task.assignee.shared": "Shared pool",
  "task.assignee.captain": "Captain",
  "task.depth": "Depth {depth}",
  "task.decomposing": "The captain is breaking the goal into tasks",
  "task.depsNote": "deps {deps}",
  "task.roundTitle": "Repair round {round}",
  "task.sourceTitle": "Repairing {taskId}",
  "task.takenTitle": "Captain shadow takeover: the member keeps commit rights",
  "task.taken": "Captain takeover",
  "task.verdict.pass": "pass",
  "task.verdict.needs_revision": "revise",
  "task.verdict.reject": "reject",
  "task.elapsedTitle": "Total task time",
  "member.tokensTitle": "Cumulative tokens",
  "member.info": "Member details",
  "member.model": "Model",
  "member.context": "Context",
  "member.context.fork": "fork",
  "ticker.aria": "Activity timeline",
  "now.title": "Happening now",
  "now.hint": "Click to follow {name} only",
  "stream.filter.all": "All",
  "stream.filter.task": "Tasks",
  "stream.filter.msg": "Messages",
  "stream.filter.member": "Following {name}",
  "stream.count": "{shown}/{total}",
  "stream.older": "Load earlier",
  "stream.empty": "Nothing yet \u2014 dispatches, progress notes, and mail land here in order",
  "stream.from": "wrote",
  "wm.title": "Task meter",
  "wm.hint": "{status} \xB7 click to locate in the stream",
  "card.readonly": "Archived snapshot \xB7 read-only",
  "pop.latest": "Latest progress",
  "pop.assignee": "Assignee",
  "pop.deps": "Dependencies",
  "pop.elapsed": "Elapsed",
  "op.team-created": "team created",
  "op.member-added": "member added",
  "op.member-removed": "member removed",
  "op.task-created": "task created",
  "op.plan-edited": "plan edited",
  "op.plan-feedback-requested": "revision requested",
  "op.team-approved": "approved",
  "op.plan-discarded": "plan discarded",
  "op.team-halted": "team halted",
  "op.team-resumed": "team resumed",
  "op.team-deleted": "team archived",
  "op.memory-recalled": "recalled memory",
  "op.memory-promoted": "promoted memory",
  "op.task-dispatched": "dispatch",
  "op.task-claimed": "claim",
  "op.task-progress": "progress",
  "op.task-updated": "update",
  "op.task-reassigned": "reassigned",
  "op.task-shadow-takeover": "shadow takeover",
  "op.message-sent": "sent mail",
  "op.dispatch-rolled-back": "dispatch rolled back",
  "op.repair-derived": "repair derived",
  "op.repair-cancelled": "repair cancelled",
  "op.repair-round-limit": "repair rounds exhausted",
  "op.repair-skip-duplicate": "repair deduped",
  "v1.tab.tasks": "Tasks DAG",
  "v1.tab.roster": "Roster",
  "v1.tab.timeline": "Timeline",
  "v1.kpi.tasks": "Tasks",
  "v1.kpi.active": "Active",
  "v1.kpi.tokens": "Tokens",
  "v1.kpi.unread": "Unread",
  "v1.dag.dep": "Dependency",
  "v1.dag.repair": "Repair loop",
  "v1.dag.hint": "Click node to focus task",
  "v1.member.openTrace": "Transcript",
  "v1.plan.edit": "Edit plan",
  "v1.plan.closeEdit": "Hide editor",
  "op.stalled-orphan-requeued": "orphan requeued",
  "op.stranded-captain-task-requeued": "stranded task requeued",
  "op.stall-parked-notify": "parked-stall notice",
  "op.stall-running-notify": "running-stall notice",
  "role.lead": "Lead",
  "role.researcher": "Researcher",
  "role.engineer": "Engineer",
  "role.reviewer": "Reviewer",
  "role.qa": "QA",
  "role.security": "Security",
  "role.docs": "Docs",
  "role.designer": "Designer",
  "role.operator": "Operator",
  "role.data": "Data",
  "command.panelUnavailable": "No TeamsX panel is available to respond \u2014 enter a session first, then run /teamsx",
  "command.hintDismiss": "Dismiss hint"
};

// .lib-staging/client/panel-hosts.js
function useSheetOccluded() {
  const [occluded, setOccluded] = (0, import_react8.useState)(() => isSheetOpen() && window.matchMedia("(max-width: 768px)").matches);
  (0, import_react8.useEffect)(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const sync = () => {
      setOccluded(isSheetOpen() && mq.matches);
    };
    sync();
    const unsubscribe = onSheetOpen(sync);
    mq.addEventListener("change", sync);
    return () => {
      unsubscribe();
      mq.removeEventListener("change", sync);
    };
  }, []);
  return occluded;
}
var HOST_ID = "teams-x";
var HOST_KIND = "teams-x";
var GUIDE_ORDER = 30;
function TabBody({ sessionId, t, openMember }) {
  return (0, import_jsx_runtime10.jsx)("div", { className: `${ActivityPanel_default.panel} ${ActivityPanel_default.panelTab}`, children: (0, import_jsx_runtime10.jsx)(TeamsXPanelBody, { sessionId, t, openMember }) });
}
function TeamsXTabBody(props) {
  const occluded = useSheetOccluded();
  if (occluded)
    return (0, import_jsx_runtime10.jsx)(import_jsx_runtime10.Fragment, {});
  return (0, import_jsx_runtime10.jsx)(TabBody, { ...props });
}
function makeTabTitle(t) {
  const translate = makeT(t);
  return function TeamsXTabTitle() {
    return (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [(0, import_jsx_runtime10.jsx)(TeamsXLogo, { size: 16, className: ActivityPanel_default.tabTitleIcon, decorative: true }), (0, import_jsx_runtime10.jsx)("span", { className: ActivityPanel_default.tabTitleLabel, children: versionedTitle(translate, "tab") })] });
  };
}
function registerSidebarTab(ctx, openMember, t) {
  const translate = makeT(t);
  const reveal = () => {
    const column = ctx.get?.("sidebarRight");
    if (column === void 0 || typeof column.openTab !== "function")
      return false;
    try {
      const park = window.innerWidth < 768 && column.isExpanded?.() === false;
      column.openTab(HOST_KIND);
      if (park)
        column.toggleExpanded?.();
      return true;
    } catch (error) {
      console.warn("teams-x: could not open the TeamsX tab in the right Sidebar", error);
      return false;
    }
  };
  ctx.inject(["sidebarRightTabs"], (injected) => {
    const disposers = [];
    const own = (result) => {
      if (typeof result === "function")
        disposers.push(result);
    };
    try {
      const tabs = injected.sidebarRightTabs;
      if (tabs === void 0 || typeof tabs.register !== "function")
        return;
      own(tabs.register({
        id: HOST_ID,
        kind: HOST_KIND,
        title: () => versionedTitle(translate, "tab"),
        guide: [{
          id: HOST_ID,
          order: GUIDE_ORDER,
          title: () => versionedTitle(translate, "tab"),
          description: () => translate("sidebar.guideDescription"),
          icon: TeamsXLogo
        }]
      }));
      own(injected.slots.inject("sidebar.right.pane.tab", () => injected.slots.register({
        name: "sidebar.right.pane.tab",
        key: HOST_ID,
        locale: TEAMSX_LOCALE_NAMESPACE,
        inject: () => ({ openMember })
      }, TeamsXTabBody)));
      own(injected.slots.inject("sidebar.right.pane.tab.title", () => injected.slots.register({
        name: "sidebar.right.pane.tab.title",
        key: HOST_ID
      }, makeTabTitle(t))));
    } catch (error) {
      for (const dispose of disposers)
        dispose();
      console.warn("teams-x: right Sidebar tab unavailable on this host", error);
      return;
    }
    return () => {
      for (const dispose of disposers)
        dispose();
    };
  });
  return reveal;
}
function registerPanelHosts(ctx, openMember) {
  const locale = ctx.locale;
  if (typeof locale.bind !== "function") {
    console.warn("teams-x: locale.bind unavailable; the right Sidebar tab is disabled");
    return () => false;
  }
  const t = locale.bind(TEAMSX_LOCALE_NAMESPACE);
  return registerSidebarTab(ctx, openMember, t);
}

// .lib-staging/client/hint-host.js
var import_jsx_runtime11 = require("react/jsx-runtime");
var import_react9 = require("react");
var import_react_dom3 = require("react-dom");

// teamsx-css:/Volumes/DataDisk/DSH/dsh-teams-x/src/client/hint-host.module.css
var css2 = ".BtA3SW_hint{z-index:10000;max-width:480px;color:var(--dsw-alias-label-primary,#f9fafb);background:var(--dsw-alias-bg-base,#1e293b);border-radius:8px;align-items:center;gap:12px;padding:10px 16px;font-size:13px;line-height:1.5;animation:.2s ease-out BtA3SW_teamsx-hint-fade-in;display:flex;position:fixed;bottom:24px;left:50%;transform:translate(-50%);box-shadow:0 4px 12px #0000004d}.BtA3SW_message{flex:1;min-width:0}.BtA3SW_close{cursor:pointer;width:24px;height:24px;color:var(--dsw-alias-label-secondary,#94a3b8);background:0 0;border:none;border-radius:4px;flex-shrink:0;justify-content:center;align-items:center;font-size:16px;line-height:1;display:inline-flex}.BtA3SW_close:hover{color:var(--dsw-alias-label-primary,#f9fafb);background:var(--dsw-alias-interactive-bg-hover,#ffffff14)}@keyframes BtA3SW_teamsx-hint-fade-in{0%{opacity:0;transform:translate(-50%)translateY(8px)}to{opacity:1;transform:translate(-50%)translateY(0)}}";
var tagId2 = "dsh-teams-x/hint-host.module.css";
if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId2) + "]") === null) {
  const tag = document.createElement("style");
  tag.dataset.plugin = "dsh-teams-x";
  tag.dataset.pluginCss = tagId2;
  tag.textContent = css2;
  document.head.appendChild(tag);
}
var hint_host_default = { "close": "BtA3SW_close", "hint": "BtA3SW_hint", "message": "BtA3SW_message", "teamsx-hint-fade-in": "BtA3SW_teamsx-hint-fade-in" };

// .lib-staging/client/hint-host.js
var AUTO_DISMISS_MS = 6e3;
function TeamsXHintHost(props) {
  const { t } = props;
  const [visible, setVisible] = (0, import_react9.useState)(false);
  const timerRef = (0, import_react9.useRef)(void 0);
  (0, import_react9.useEffect)(() => {
    const unsubscribe = onTeamsXPanelUnclaimed((_sessionId) => {
      setVisible(true);
      if (timerRef.current !== void 0)
        clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setVisible(false);
        timerRef.current = void 0;
      }, AUTO_DISMISS_MS);
    });
    return () => {
      unsubscribe();
      if (timerRef.current !== void 0)
        clearTimeout(timerRef.current);
    };
  }, []);
  if (!visible || typeof document === "undefined")
    return null;
  return (0, import_react_dom3.createPortal)((0, import_jsx_runtime11.jsxs)("div", { className: hint_host_default.hint, role: "status", "aria-live": "polite", children: [(0, import_jsx_runtime11.jsx)("span", { className: hint_host_default.message, children: t("command.panelUnavailable") }), (0, import_jsx_runtime11.jsx)("button", { className: hint_host_default.close, "aria-label": t("command.hintDismiss"), title: t("command.hintDismiss"), onClick: () => {
    setVisible(false);
    if (timerRef.current !== void 0) {
      clearTimeout(timerRef.current);
      timerRef.current = void 0;
    }
  }, children: "\xD7" })] }), document.body);
}

// .lib-staging/client/card-state.js
var TEAMSX_CARD_EVENT_TYPES = [
  "teamsx/team-created",
  "teamsx/team-approved",
  "teamsx/team-halted",
  "teamsx/team-resumed",
  "teamsx/team-deleted",
  "teamsx/plan-discarded",
  "teamsx/member-added",
  "teamsx/member-removed",
  "teamsx/task-created",
  "teamsx/task-updated",
  "teamsx/message-sent"
];
function stringField(data, key) {
  if (typeof data !== "object" || data === null)
    return "";
  const value = data[key];
  return typeof value === "string" ? value : "";
}
function teamsXCardMatchRole(eventType, data) {
  if (!TEAMSX_CARD_EVENT_TYPES.includes(eventType))
    return null;
  const teamId = stringField(data, "teamId");
  if (teamId === "")
    return null;
  return { id: teamId, role: eventType === "teamsx/team-created" ? "start" : "update" };
}
function teamsXCardStart(data) {
  const phase = stringField(data, "phase");
  return {
    name: stringField(data, "name"),
    captainSessionId: stringField(data, "captainSessionId"),
    phase: phase === "running" ? "running" : "staged",
    halted: false,
    members: [],
    tasks: []
  };
}
function teamsXCardUpdate(state, eventType, data) {
  switch (eventType) {
    case "teamsx/team-approved":
      return { ...state, phase: "running" };
    case "teamsx/team-halted":
      return { ...state, halted: true };
    case "teamsx/team-resumed":
      return { ...state, halted: false };
    case "teamsx/team-deleted":
    case "teamsx/plan-discarded":
      return { ...state, phase: "deleted" };
    case "teamsx/member-added": {
      const name = stringField(data, "name");
      if (name === "")
        return state;
      const childId = stringField(data, "memberId");
      const role = stringField(data, "role") !== "" ? stringField(data, "role") : void 0;
      const member = { name, status: "active", ...childId !== "" ? { childId } : {}, ...role !== void 0 ? { role } : {} };
      return {
        ...state,
        members: [...state.members.filter((item) => item.name !== name), member]
      };
    }
    case "teamsx/member-removed": {
      const memberId = stringField(data, "memberId");
      const name = stringField(data, "name");
      return {
        ...state,
        members: state.members.map((member) => member.name === name || memberId !== "" && member.childId === memberId ? { ...member, status: "removed" } : member)
      };
    }
    case "teamsx/task-created": {
      const taskId = stringField(data, "taskId");
      if (taskId === "")
        return state;
      const assignee = stringField(data, "assignee");
      const task = {
        id: taskId,
        subject: stringField(data, "subject"),
        status: "pending",
        ...assignee !== "" ? { assignee } : {}
      };
      return {
        ...state,
        tasks: [...state.tasks.filter((item) => item.id !== taskId), task]
      };
    }
    case "teamsx/task-updated": {
      const taskId = stringField(data, "taskId");
      const status = stringField(data, "status");
      const assignee = stringField(data, "assignee");
      const round = typeof data?.round === "number" ? data.round : void 0;
      const takenOverBy = stringField(data, "takenOverBy") === "captain" ? "captain" : void 0;
      return {
        ...state,
        tasks: state.tasks.map((task) => task.id === taskId ? {
          ...task,
          ...status !== "" ? { status } : {},
          ...assignee !== "" ? { assignee } : {},
          ...round !== void 0 ? { round } : {},
          // 影子接管结束（takenOverBy 清空）时从卡片任务行同步移除标记
          ...data !== null && typeof data === "object" && "takenOverBy" in data ? { takenOverBy } : {}
        } : task)
      };
    }
    default:
      return state;
  }
}

// .lib-staging/client/card-definition.js
var teamsXCardDefinition = {
  kind: "teamsx",
  target: "chat",
  match: (event) => {
    if (!TEAMSX_CARD_EVENT_TYPES.includes(event.type))
      return null;
    return teamsXCardMatchRole(event.type, event.data);
  },
  start: (_context, match) => {
    if (match.event.type !== "teamsx/team-created") {
      throw new Error("teamsx card start requires teamsx/team-created");
    }
    return teamsXCardStart(match.event.data);
  },
  update: (context, match) => teamsXCardUpdate(context.state, match.event.type, match.event.data),
  buildViewNode: (context) => {
    if (context.start === void 0)
      return null;
    return {
      key: context.key,
      kind: "teamsx-card",
      id: context.id,
      target: "chat",
      anchorSeq: context.start.event.seq,
      location: context.start.location,
      visibility: "visible",
      data: context.state
    };
  }
};

// .lib-staging/client/TeamsXCardPanel.js
var import_jsx_runtime12 = require("react/jsx-runtime");

// teamsx-css:/Volumes/DataDisk/DSH/dsh-teams-x/src/client/TeamsXCard.module.css
var css3 = ".Gab3Aa_card{border:.5px solid var(--dsw-alias-border-l3,#3c3c3d);background:var(--dsw-alias-bg-base);border-radius:10px;flex-direction:column;gap:6px;max-width:560px;padding:8px 10px;display:flex}.Gab3Aa_cardHeader{flex-wrap:wrap;align-items:center;gap:6px;display:flex}.Gab3Aa_cardName{color:var(--dsw-alias-label-primary,#f9fafb);text-overflow:ellipsis;white-space:nowrap;max-width:200px;font-size:12px;font-weight:600;overflow:hidden}.Gab3Aa_cardBadge{border:1px solid var(--dsw-alias-border-l2,#3c3c3d);color:var(--dsw-alias-label-secondary,#9ba0aa);border-radius:999px;padding:1px 8px;font-size:10px}.Gab3Aa_cardBadge[data-phase=running]{color:var(--dsw-alias-state-business-primary,#679efe);border-color:var(--dsw-alias-state-business-primary,#679efe)}.Gab3Aa_cardBadge[data-phase=deleted]{text-decoration:line-through}.Gab3Aa_cardHalted{color:var(--dsw-alias-state-warn-primary,#f5a623);border:1px solid var(--dsw-alias-state-warn-primary,#f5a623);border-radius:999px;padding:1px 8px;font-size:10px}.Gab3Aa_cardCounts{color:var(--dsw-alias-label-secondary,#9ba0aa);font-variant-numeric:tabular-nums;margin-left:auto;font-size:11px}.Gab3Aa_cardRoster{flex-direction:column;gap:2px;display:flex}.Gab3Aa_cardMember{color:var(--dsw-alias-label-primary,#f9fafb);text-align:left;background:0 0;border:none;border-radius:5px;align-items:center;gap:6px;min-width:0;padding:2px 4px;font-size:12px;display:flex}button.Gab3Aa_cardMember{cursor:pointer}button.Gab3Aa_cardMember:hover{background:var(--dsw-alias-interactive-bg-hover,#ffffff14)}.Gab3Aa_cardMember[data-status=removed]{opacity:.5}.Gab3Aa_cardDot{background:var(--dsw-alias-state-business-primary,#679efe);border-radius:999px;flex:none;width:7px;height:7px}.Gab3Aa_cardDot[data-state=removed]{background:var(--dsw-alias-label-tertiary,#6b7280)}.Gab3Aa_cardMemberName{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.Gab3Aa_cardMemberRole{color:var(--dsw-alias-label-secondary,#9ba0aa);font-size:10px}.Gab3Aa_cardMemberState{color:var(--dsw-alias-label-tertiary,#6b7280);font-size:10px}.Gab3Aa_cardTasks{border-top:.5px solid var(--dsw-alias-border-l3,#3c3c3d);flex-direction:column;gap:2px;padding-top:4px;display:flex}.Gab3Aa_cardTask{align-items:center;gap:6px;min-width:0;font-size:12px;display:flex}.Gab3Aa_cardTask[data-status=completed] .Gab3Aa_cardTaskSubject{color:var(--dsw-alias-label-secondary,#9ba0aa);text-decoration:line-through}.Gab3Aa_cardTask[data-status=failed] .Gab3Aa_cardTaskStatus{color:var(--dsw-alias-state-error-primary,#f25a5a)}.Gab3Aa_cardTaskId{font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-tertiary,#6b7280);flex:none;min-width:22px;font-size:10px}.Gab3Aa_cardTaskSubject{text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}.Gab3Aa_cardTaskStatus{color:var(--dsw-alias-label-secondary,#9ba0aa);flex:none;margin-left:auto;font-size:10px}.Gab3Aa_cardMore{color:var(--dsw-alias-label-tertiary,#6b7280);padding-left:28px;font-size:11px}";
var tagId3 = "dsh-teams-x/TeamsXCard.module.css";
if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId3) + "]") === null) {
  const tag = document.createElement("style");
  tag.dataset.plugin = "dsh-teams-x";
  tag.dataset.pluginCss = tagId3;
  tag.textContent = css3;
  document.head.appendChild(tag);
}
var TeamsXCard_default = { "card": "Gab3Aa_card", "cardBadge": "Gab3Aa_cardBadge", "cardCounts": "Gab3Aa_cardCounts", "cardDot": "Gab3Aa_cardDot", "cardHalted": "Gab3Aa_cardHalted", "cardHeader": "Gab3Aa_cardHeader", "cardMember": "Gab3Aa_cardMember", "cardMemberName": "Gab3Aa_cardMemberName", "cardMemberRole": "Gab3Aa_cardMemberRole", "cardMemberState": "Gab3Aa_cardMemberState", "cardMore": "Gab3Aa_cardMore", "cardName": "Gab3Aa_cardName", "cardRoster": "Gab3Aa_cardRoster", "cardTask": "Gab3Aa_cardTask", "cardTaskId": "Gab3Aa_cardTaskId", "cardTaskStatus": "Gab3Aa_cardTaskStatus", "cardTaskSubject": "Gab3Aa_cardTaskSubject", "cardTasks": "Gab3Aa_cardTasks" };

// .lib-staging/client/TeamsXCardPanel.js
var MAX_TASK_ROWS = 8;
function phaseKey(phase) {
  return phase === "running" ? "team.phase.running" : phase === "deleted" ? "card.phase.deleted" : "team.phase.staged";
}
function CardMemberRow({ member, captainSessionId, openMember, t }) {
  const openable = member.status === "active" && member.childId !== void 0;
  const content = (0, import_jsx_runtime12.jsxs)(import_jsx_runtime12.Fragment, { children: [(0, import_jsx_runtime12.jsx)("span", { className: TeamsXCard_default.cardDot, "data-state": member.status, "aria-hidden": true }), (0, import_jsx_runtime12.jsx)("span", { className: TeamsXCard_default.cardMemberName, children: member.name }), member.role !== void 0 && (0, import_jsx_runtime12.jsx)("span", { className: TeamsXCard_default.cardMemberRole, children: member.role }), member.status === "removed" && (0, import_jsx_runtime12.jsx)("span", { className: TeamsXCard_default.cardMemberState, children: t("member.state.removed") })] });
  if (!openable || member.childId === void 0) {
    return (0, import_jsx_runtime12.jsx)("span", { className: TeamsXCard_default.cardMember, "data-status": member.status, children: content });
  }
  const childId = member.childId;
  return (0, import_jsx_runtime12.jsx)("button", { type: "button", className: TeamsXCard_default.cardMember, "data-status": member.status, onClick: () => {
    openMember(captainSessionId, childId);
  }, title: t("member.openSession"), children: content });
}
function TeamsXCardPanel({ node, t, openMember }) {
  const data = node.data;
  if (typeof data?.name !== "string" || data.name === "")
    return (0, import_jsx_runtime12.jsx)(import_jsx_runtime12.Fragment, {});
  const done = data.tasks.filter((task) => task.status === "completed").length;
  const visible = data.tasks.slice(0, MAX_TASK_ROWS);
  const hidden = data.tasks.length - visible.length;
  const activeMembers = data.members.filter((member) => member.status === "active").length;
  return (0, import_jsx_runtime12.jsxs)("div", { className: TeamsXCard_default.card, "data-phase": data.phase, "data-halted": data.halted === true || void 0, children: [(0, import_jsx_runtime12.jsxs)("header", { className: TeamsXCard_default.cardHeader, children: [(0, import_jsx_runtime12.jsx)(TeamsXLogo, { size: 16, decorative: true }), (0, import_jsx_runtime12.jsx)("span", { className: TeamsXCard_default.cardName, title: data.name, children: data.name }), (0, import_jsx_runtime12.jsx)("span", { className: TeamsXCard_default.cardBadge, "data-phase": data.phase, children: t(phaseKey(data.phase)) }), data.halted === true && (0, import_jsx_runtime12.jsx)("span", { className: TeamsXCard_default.cardHalted, children: t("team.halted") }), (0, import_jsx_runtime12.jsxs)("span", { className: TeamsXCard_default.cardCounts, children: [t("editor.members"), " ", activeMembers, " \xB7 ", t("team.done", { done, total: data.tasks.length })] })] }), data.members.length > 0 && (0, import_jsx_runtime12.jsx)("div", { className: TeamsXCard_default.cardRoster, children: data.members.map((member) => (0, import_jsx_runtime12.jsx)(CardMemberRow, { member, captainSessionId: data.captainSessionId, openMember, t }, member.name)) }), visible.length > 0 && (0, import_jsx_runtime12.jsxs)("div", { className: TeamsXCard_default.cardTasks, children: [visible.map((task) => (0, import_jsx_runtime12.jsxs)("div", { className: TeamsXCard_default.cardTask, "data-status": task.status, children: [(0, import_jsx_runtime12.jsx)("span", { className: TeamsXCard_default.cardTaskId, children: task.id }), (0, import_jsx_runtime12.jsx)("span", { className: TeamsXCard_default.cardTaskSubject, title: task.subject, children: task.subject }), (0, import_jsx_runtime12.jsx)("span", { className: TeamsXCard_default.cardTaskStatus, children: t(`task.status.${task.status}`) })] }, task.id)), hidden > 0 && (0, import_jsx_runtime12.jsx)("span", { className: TeamsXCard_default.cardMore, children: t("card.more", { count: hidden }) })] })] });
}

// .lib-staging/client/session-navigation.js
function openTeamsXMember(uiWorkspace, sessions2, parentSessionId, childSessionId) {
  const retained = sessions2.subagentAddress?.(childSessionId);
  const address = retained?.parentSessionId === parentSessionId ? retained : { parentSessionId, childSessionId, mode: "continuable" };
  uiWorkspace.openSession(address);
  return "subagent";
}

// .lib-staging/client/index.js
var inject = ["slots", "locale", "sessions", "uiWorkspace", "uiConversation"];
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(TEAMSX_LOCALE_NAMESPACE, { zh, en }), "teams-x: dictionaries");
  const sessions2 = ctx.sessions;
  provideSessions(sessions2);
  const openMember = (parentId, childId) => {
    try {
      openTeamsXMember(ctx.uiWorkspace, sessions2, parentId, childId);
    } catch (error) {
      console.warn(`teams-x: failed to open member transcript ${childId}: ${String(error)}`);
    }
  };
  const openSidebar = registerPanelHosts(ctx, openMember);
  ctx.slots.inject("conversation.session.header.actions", () => ctx.slots.register({
    name: "conversation.session.header.actions",
    id: "teams-x-activity",
    // After the jobs entry (20): process work reads before team activity.
    order: 30,
    label: "TeamsX activity",
    locale: TEAMSX_LOCALE_NAMESPACE
  }, (props) => (0, import_jsx_runtime13.jsx)(ActivityPanel, { ...props, openMember, openSidebar })));
  registerConversationCard(ctx, openMember);
  registerTeamsXCommand(ctx);
  registerPanelHintHost(ctx);
}
function registerConversationCard(ctx, openMember) {
  try {
    const events = ctx.uiConversation?.events;
    if (typeof events?.register !== "function") {
      console.warn("teams-x: conversation events registry unavailable; in-chat team cards disabled");
      return;
    }
    events.register(teamsXCardDefinition);
  } catch (error) {
    console.warn("teams-x: failed to register team cards; keeping the header panel only", error);
    return;
  }
  try {
    ctx.slots.inject("conversation.chat.node", () => ctx.slots.register({
      name: "conversation.chat.node",
      key: "teamsx-card",
      locale: TEAMSX_LOCALE_NAMESPACE,
      inject: () => ({ openMember })
    }, TeamsXCardPanel));
  } catch (error) {
    console.warn("teams-x: failed to register the team card renderer", error);
  }
}
function registerTeamsXCommand(ctx) {
  try {
    ctx.inject(["commandUi"], (scope) => {
      try {
        const command = scope.get("commandUi");
        ctx.effect(() => command.register({
          name: "teamsx",
          // dsh >= 0.1.5 commandUi contract: description is a lazy
          // localized-text resolver, not a static string.
          description: () => "Open the TeamsX team panel",
          available: (session) => {
            const sessions2 = ctx.sessions;
            if (typeof sessions2.subagentAddress !== "function")
              return true;
            return sessions2.subagentAddress(session.sessionId) === void 0;
          },
          ui: {
            kind: "popupSelect",
            options: async () => [{ id: "open", label: "TeamsX" }],
            onSelect: async (_option, session) => {
              requestTeamsXPanel(session.sessionId);
            }
          }
        }), "teams-x: /teamsx command");
      } catch (error) {
        console.warn("teams-x: commandUi unavailable; the /teamsx command is disabled", error);
      }
    });
  } catch (error) {
    console.warn("teams-x: commandUi service missing; the /teamsx command is disabled", error);
  }
}
function registerPanelHintHost(ctx) {
  try {
    ctx.slots.inject("sidebar.footer.action", () => ctx.slots.register({
      name: "sidebar.footer.action",
      id: "teams-x-hint-host",
      locale: TEAMSX_LOCALE_NAMESPACE
    }, (props) => (0, import_jsx_runtime13.jsx)(TeamsXHintHost, { ...props })));
  } catch (error) {
    console.warn("teams-x: sidebar.footer.action slot unavailable; the /teamsx empty-state hint is disabled", error);
  }
}
return module.exports;
} });
//# sourceMappingURL=client.js.map
