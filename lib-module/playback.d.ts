import { type StageRenderer, type Bounds } from './stage.js';
export { stageView } from './stage.js';
interface Row {
    event: {
        sequence: number;
        op: string;
        path?: string;
        blockId?: string;
        threadId: string;
        error?: {
            code: string;
        };
        diff?: unknown;
        catalog?: {
            id: string;
            version: string;
            operationId: string;
        };
    };
    value: unknown;
    counts: object;
    elapsed: number;
}
interface State {
    history: {
        frames: Row[];
        counts: object;
        dropped: number;
    };
    active: boolean;
    waiting?: boolean;
    available: boolean;
    elapsed: number;
}
interface TargetItem {
    id: string;
    label: string;
    /** The costume or backdrop on show now. Read again each time the list opens. */
    icon?(): string | undefined;
}
interface Actions {
    renderer?: StageRenderer;
    bounds?(event: object): Bounds | undefined;
    hosted?: boolean;
    start(name: string, limit: number): void;
    stop(): void;
    clear(): void;
    close(): void;
    names?(): string[];
    select(id: string): void;
    highlight(id?: string): boolean;
}
export declare function mountPlayback(host: HTMLElement, ja: boolean, actions: Actions): {
    configure(items: TargetItem[], id: string, names: string[]): void;
    update(next: State): void;
    suspend(): void;
    dispose(): void;
};
