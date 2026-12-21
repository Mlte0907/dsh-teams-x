import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import css from './ActivityPanel.module.css';
function toneOf(task) {
    if (task.state === 'blocked')
        return 'blocked';
    if (task.status === 'in_progress' || task.status === 'claimed')
        return 'running';
    if (task.status === 'completed')
        return 'done';
    if (task.status === 'failed')
        return 'failed';
    return 'pending';
}
const NODE_W = 128;
const NODE_H = 54;
const GAP_X = 28;
const GAP_Y = 16;
const PAD_X = 12;
const TOP_AXIS_Y = 20;
const NODE_START_Y = 30;
const TONE_COLOR = {
    done: 'var(--tx-ok)',
    running: 'var(--tx-accent)',
    failed: 'var(--tx-bad)',
    blocked: 'var(--tx-warn)',
    pending: 'var(--tx-text-3)',
};
function truncateLabel(text, maxChars = 7) {
    return text.length > maxChars ? `${text.slice(0, maxChars)}…` : text;
}
export function DagGraph({ tasks, selectedTaskId, onSelectTask, t }) {
    if (tasks.length === 0)
        return null;
    const layers = new Map();
    for (const task of tasks) {
        const depth = Number.isFinite(task.depth) ? task.depth : 0;
        const bucket = layers.get(depth);
        if (bucket === undefined)
            layers.set(depth, [task]);
        else
            bucket.push(task);
    }
    const depths = [...layers.keys()].sort((a, b) => a - b);
    const maxRows = Math.max(...[...layers.values()].map((rows) => rows.length));
    const hasRepair = tasks.some((task) => task.repairOf !== undefined && task.repairOf !== '');
    const bottomPad = hasRepair ? 28 : 12;
    const contentH = maxRows * NODE_H + Math.max(0, maxRows - 1) * GAP_Y;
    const totalW = PAD_X * 2 + depths.length * NODE_W + Math.max(0, depths.length - 1) * GAP_X;
    const totalH = NODE_START_Y + contentH + bottomPad;
    const positions = new Map();
    depths.forEach((depth, colIdx) => {
        const rows = layers.get(depth) ?? [];
        const colH = rows.length * NODE_H + Math.max(0, rows.length - 1) * GAP_Y;
        const startY = NODE_START_Y + (contentH - colH) / 2;
        rows.forEach((task, rowIdx) => {
            positions.set(task.id, {
                x: PAD_X + colIdx * (NODE_W + GAP_X),
                y: startY + rowIdx * (NODE_H + GAP_Y),
            });
        });
    });
    return (_jsxs("div", { className: css.v1DagBox, children: [_jsx("div", { className: css.v1DagScroll, children: _jsxs("svg", { className: css.v1DagSvg, width: totalW, height: totalH, viewBox: `0 0 ${totalW} ${totalH}`, role: 'img', "aria-label": t('v1.tab.tasks'), children: [_jsxs("defs", { children: [_jsx("marker", { id: 'tx-v3-arrow-dep', markerWidth: '7', markerHeight: '7', refX: '5', refY: '3.5', orient: 'auto', children: _jsx("path", { d: 'M0,0.5 L5.5,3.5 L0,6.5 Z', fill: 'var(--tx-viz-edge)' }) }), _jsx("marker", { id: 'tx-v3-arrow-repair', markerWidth: '7', markerHeight: '7', refX: '5', refY: '3.5', orient: 'auto', children: _jsx("path", { d: 'M0,0.5 L5.5,3.5 L0,6.5 Z', fill: 'var(--tx-bad)' }) })] }), depths.map((depth, colIdx) => {
                            const x = PAD_X + colIdx * (NODE_W + GAP_X);
                            return (_jsx("text", { x: x + 2, y: TOP_AXIS_Y - 4, fontSize: 12, fill: 'var(--tx-text-3)', children: `Stage ${depth}` }, `stage-${depth}`));
                        }), tasks.flatMap((task) => task.dependencies.map((depId) => {
                            const from = positions.get(depId);
                            const to = positions.get(task.id);
                            if (from === undefined || to === undefined)
                                return null;
                            const isRepair = task.repairOf === depId;
                            if (isRepair) {
                                const sx = from.x + NODE_W / 2;
                                const ex = to.x + NODE_W / 2;
                                const yBot = Math.max(from.y, to.y) + NODE_H;
                                const curveY = yBot + 18;
                                const labelText = `R${task.round ?? 1}`;
                                return (_jsxs("g", { children: [_jsx("path", { d: `M ${sx} ${from.y + NODE_H} Q ${(sx + ex) / 2} ${curveY + 6} ${ex} ${to.y + NODE_H + 2}`, fill: 'none', stroke: 'var(--tx-bad)', strokeWidth: 1.5, strokeDasharray: '4 3', markerEnd: 'url(#tx-v3-arrow-repair)' }), _jsx("text", { x: (sx + ex) / 2, y: curveY + 6, textAnchor: 'middle', fontSize: 12, fill: 'var(--tx-bad)', children: labelText })] }, `rep-${depId}->${task.id}`));
                            }
                            const x1 = from.x + NODE_W;
                            const y1 = from.y + NODE_H / 2;
                            const x2 = to.x - 2;
                            const y2 = to.y + NODE_H / 2;
                            const mx = (x1 + x2) / 2;
                            return (_jsx("path", { d: `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`, fill: 'none', stroke: 'var(--tx-viz-edge)', strokeWidth: 1.5, markerEnd: 'url(#tx-v3-arrow-dep)' }, `${depId}->${task.id}`));
                        })), tasks.map((task) => {
                            const pos = positions.get(task.id);
                            if (pos === undefined)
                                return null;
                            const tone = toneOf(task);
                            const selected = selectedTaskId === task.id;
                            const isRepair = task.repairOf !== undefined && task.repairOf !== '';
                            const stroke = selected ? 'var(--tx-accent)' : isRepair ? 'var(--tx-bad)' : 'var(--tx-hairline)';
                            const title = `${task.id.toUpperCase()}${task.round !== undefined ? ` R${task.round}` : ''}`;
                            return (_jsxs("g", { className: css.v1DagNode, role: 'button', tabIndex: 0, "aria-label": `${task.id} ${task.subject}`, onClick: () => { onSelectTask(task.id); }, onKeyDown: (e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        onSelectTask(task.id);
                                    }
                                }, children: [_jsx("rect", { className: css.v1DagRect, x: pos.x, y: pos.y, width: NODE_W, height: NODE_H, rx: 8, fill: 'var(--tx-surface-hover)', stroke: stroke, strokeWidth: selected ? 1.5 : 1 }), _jsx("rect", { x: pos.x, y: pos.y + 8, width: 3, height: NODE_H - 16, rx: 1.5, fill: TONE_COLOR[tone] }), _jsx("text", { x: pos.x + 12, y: pos.y + 21, fontSize: 12, fontWeight: 600, fill: 'var(--tx-text-1)', children: title }), _jsx("text", { x: pos.x + 12, y: pos.y + 40, fontSize: 12, fill: 'var(--tx-text-2)', children: truncateLabel(task.subject) })] }, task.id));
                        })] }) }), _jsxs("div", { className: css.v1DagLegend, children: [_jsxs("span", { className: css.v1DagLegendItem, children: [_jsx("span", { className: css.v1LegendLine, "aria-hidden": true }), t('v1.dag.dep')] }), hasRepair && (_jsxs("span", { className: css.v1DagLegendItem, children: [_jsx("span", { className: css.v1LegendLine, "data-repair": true, "aria-hidden": true }), t('v1.dag.repair')] })), _jsx("span", { className: css.v1DagHint, children: t('v1.dag.hint') })] })] }));
}
