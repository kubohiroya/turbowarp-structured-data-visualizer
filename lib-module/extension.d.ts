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
    chartSvg(args: {
        TYPE: unknown;
        DATA: unknown;
    }): string;
    chartSvgWithOptions(args: {
        TYPE: unknown;
        DATA: unknown;
        OPTIONS: unknown;
    }): string;
    svgDataUri(args: {
        SVG: unknown;
    }): string;
    sparkline(args: {
        VALUES: unknown;
    }): string;
    jsonOutline(args: {
        DATA: unknown;
    }): string;
    arrayStatistic(args: {
        STAT: unknown;
        VALUES: unknown;
    }): number | '';
    private chart;
    private toScratchBlock;
}
