import type { ScratchApi, TurboWarpExtension } from './runtime-api.js';
export declare class StructuredDataVisualizer implements TurboWarpExtension {
    private readonly scratch;
    constructor(scratch: ScratchApi);
    getInfo(): Record<string, unknown>;
    arrayBars(args: {
        VALUES: unknown;
    }): string;
    arraySvg(args: {
        VALUES: unknown;
    }): string;
    private toScratchBlock;
}
