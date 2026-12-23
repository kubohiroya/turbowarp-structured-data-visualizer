export interface StageRenderer {
    addOverlay(element: HTMLElement, mode: 'scale-centered'): unknown;
    removeOverlay(element: HTMLElement): void;
    getNativeSize?(): number[];
}
export type Bounds = {
    low: number;
    mid: number;
    high: number;
} | {
    end: number;
};
export interface StageFrame {
    value: unknown;
    event: {
        sequence: number;
        op: string;
        path?: string;
        diff?: unknown;
    };
    counts: object;
}
export declare function stageWindow(row: StageFrame, bounds?: Bounds): {
    i: number;
    state: string;
    text: string;
}[];
export declare function stageView(renderer: StageRenderer, doc: Document, ja: boolean, region?: {
    x: number;
    y: number;
    width: number;
}): {
    display: (row: StageFrame, bounds?: Bounds) => void;
    clear: () => void;
};
