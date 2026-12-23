export declare function playbackStatus(input: {
    available: boolean;
    target: boolean;
    name: boolean;
    active: boolean;
    waiting?: boolean;
    attempted: boolean;
    frames: number;
    counts: object;
    replaying: boolean;
    history: boolean;
}, ja: boolean): {
    status: string;
    hint: string;
    empty: string;
};
