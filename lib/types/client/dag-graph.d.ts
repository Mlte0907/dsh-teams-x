/**
 * Interactive publication-grade SVG DAG topology for TeamsX (V1 + V3 hybrid).
 *
 * Groups tasks horizontally by `depth` with `Stage N` column labels, marks
 * node state with a crisp 3px vertical accent bar, draws solid edges for normal
 * dependencies and bottom dashed arcs for `repairOf` loops, and supports
 * pointer + keyboard selection to focus the matching task row below.
 * @module dsh-teams-x/client/dag-graph
 */
import type { ReactElement } from 'react';
import type { TeamActivityTask } from '../snapshot-types.ts';
import type { Translate } from './format.ts';
export interface DagGraphProps {
    readonly tasks: readonly TeamActivityTask[];
    readonly selectedTaskId?: string;
    readonly onSelectTask: (id: string) => void;
    readonly t: Translate;
}
export declare function DagGraph({ tasks, selectedTaskId, onSelectTask, t }: DagGraphProps): ReactElement | null;
