# Array bars

Click the green flag. The reporter reads `[2,6,4,8]` and sets Bars to `▂▆▄█`. The sample loads the sandboxed extension from Pages. Edit the JSON project and backdrop in `array-bars/`, run `pnpm build`, `pnpm samples:build` and `pnpm samples:check`.

# Chart gallery

Click the green flag, then click the chart to show the next chart type. The `Chart types` and `Chart data` lists hold one dataset per type; the Chart sprite renders the current one with `SVG [TYPE] chart of [DATA] with options [OPTIONS]` and shows it through the Skins extension (`lmsSkins`, declared in `manifest.json` under `dependencies`). Edit `chart-gallery/`, then run `pnpm samples:build` and `pnpm samples:check`.
