# TurboWarp-Structured-Data-Visualizer

<img src="assets/block-icon.svg" alt="" width="48" height="48">

English | [日本語](README.ja.md)

Render JSON data as d3-based SVG charts, text sparklines, JSON outlines and summary statistics, inside TurboWarp or from any JavaScript program.

## Runnable sample

[Open Array bars in TurboWarp Editor](https://turbowarp.org/editor?project_url=https%3A%2F%2Fkubohiroya.github.io%2Fturbowarp-structured-data-visualizer%2Fsamples%2Farray-bars.sb3) · [Download the SB3](https://kubohiroya.github.io/turbowarp-structured-data-visualizer/samples/array-bars.sb3)

The hosted links require a Pages deployment. After loading the sandboxed extension, click the green flag. The Bars monitor shows `▂▆▄█` for `[2,6,4,8]`. [Editable project and rebuild instructions](samples/README.md).

[Open Chart gallery in TurboWarp Editor](https://turbowarp.org/editor?project_url=https%3A%2F%2Fkubohiroya.github.io%2Fturbowarp-structured-data-visualizer%2Fsamples%2Fchart-gallery.sb3) · [Download the SB3](https://kubohiroya.github.io/turbowarp-structured-data-visualizer/samples/chart-gallery.sb3)

Click the green flag, then click the chart to step through all twelve chart types. The sample draws the chart SVG onto a sprite with the [Skins](https://extensions.turbowarp.org/Lily/Skins) extension from the TurboWarp gallery, which TurboWarp loads without a prompt. The Trend and Mean monitors show the sparkline and statistic blocks.

## What it does

Connect the JSON reporter from Structured Data to any input, or type JSON directly. The chart reporters return self-contained SVG text for a consumer that displays SVG; the image URI reporter wraps it as a `data:` URI for blocks that load images from a URL. The text reporters return Unicode that a variable monitor can show. The extension leaves the stage and the original data unchanged.

Twelve chart types are built on d3's layout and scale modules: `bar`, `line`, `area`, `scatter`, `histogram`, `pie`, `donut`, `heatmap`, `tree`, `treemap`, `pack` and `sunburst`. Every mark carries a `<title>` with its label and value, so viewers show a tooltip and screen readers can read it.

[Block documentation](https://kubohiroya.github.io/turbowarp-structured-data-visualizer/) · [Rendering comparison and measurements](https://github.com/kubohiroya/turbowarp-structured-data-visualizer/tree/main/experiment)

### Data shapes

| Chart | Accepted JSON |
|---|---|
| bar, line, area, pie, donut | `[3,1,4]`, `{"a":3,"b":1}`, `[["a",3],["b",1]]`, `[{"label":"a","value":3}]`, a table such as `[{"month":"Jan","apples":3,"pears":5}]` (one series per numeric column), `[[1,2],[3,4]]` (one series per row), or `{"labels":[…],"series":[{"name":"s","values":[…]}]}` |
| line, area, scatter | numeric points `[[x,y],…]` or `[{"x":1,"y":2}]`; scatter also reads `size`, `group` and `label` fields, or `[x,y,size,group]` |
| histogram | numbers, as an array or a record |
| heatmap | `[[1,2],[3,4]]`, `{"rows":[…],"columns":[…],"values":[[…]]}`, a record of records, or a table of records |
| tree, treemap, pack, sunburst | any JSON value: objects and arrays become branches, other values become leaves. Objects in d3's `{"name","value","children"}` form are read as such. Leaves are sized by their number, or 1 |

`null` marks a missing value; it leaves a gap in a line and no bar.

### Options

The `with options` block takes a JSON object. Unknown keys and invalid values make the block return an empty string, so a typo is noticed.

| Option | Default | Meaning |
|---|---|---|
| `width`, `height` | `480`, `300` | Size in pixels, 32–4096 |
| `title`, `xLabel`, `yLabel` | `""` | Chart title and axis captions |
| `color` | first scheme colour | Colour of single-series marks: hex, `rgb()`, `hsl()` or a basic name |
| `scheme` | `tableau10` / `blues` | Categorical (`tableau10`, `category10`, `set2`, `dark2`, `paired`, `pastel1`) or sequential (`blues`, `greens`, `oranges`, `reds`, `purples`, `viridis`, `magma`, `inferno`, `plasma`, `cividis`, `turbo`, `rdylbu`, `rdbu`) |
| `background`, `textColor` | none, `#333333` | Background fill and text colour |
| `fontFamily`, `fontSize` | `system-ui, sans-serif`, `11` | Text style |
| `labels` | `false` | Write values on the marks |
| `axes`, `grid`, `legend` | `true` | Show axes, horizontal grid lines and the series legend |
| `orientation` | `vertical` | `horizontal` draws bars sideways |
| `stacked` | `false` | Stack multi-series bars and areas |
| `curve` | `linear` | `linear`, `monotone`, `step`, `natural`, `cardinal` or `basis` for lines and areas |
| `points`, `radius` | `true`, `3` | Draw point markers and their radius |
| `sort` | `none` | `ascending` or `descending` for bars and slices |
| `min`, `max` | from data | Fix the value domain |
| `format` | automatic | A [d3-format](https://d3js.org/d3-format) specifier such as `,.2f`, `.0%` or `~s` |
| `bins` | `10` | Approximate number of histogram bins |
| `innerRadius` | `0` (`0.55` for donut) | Hole size as a fraction of the radius |
| `direction` | `down` | `right` lays a tree out left to right |
| `padding` | `0.2` | Gap between bars as a fraction of the band |

### Using the library from JavaScript

The same renderer is published as an ES module with the d3 code bundled, so it needs no other packages:

```js
import {render, bar} from '@kubohiroya/turbowarp-structured-data-visualizer/viz';

const svg = render({type: 'line', data: [[0, 1], [1, 3], [2, 2]], options: {title: 'Trend', curve: 'monotone'}});
document.querySelector('#chart').innerHTML = bar({apples: 3, pears: 5}, {labels: true});
```

`render` throws a `VizError` with a `code` (`INVALID_JSON`, `INVALID_DATA`, `TOO_MANY_ITEMS`, `INVALID_OPTIONS`, …); `tryRender` returns an empty string instead. The module also exports `outline`, `sparkline`, `statistic`, `svgDataUri`, the data normalizers and the option types. All text is XML-escaped and colours are validated, so untrusted data cannot inject markup.

## Requirements and safety

The extension runs in the sandbox with no network, storage or DOM access; d3 is used only for computation and the SVG is written as text. JSON input is limited to 65536 UTF-16 code units, 2000 data points, 10000 heatmap cells and 1000 hierarchy nodes in 32 levels. Invalid input returns an empty string instead of stopping the project.

The original `bars for array` and `SVG bars for array` blocks keep their exact output: 1–64 finite, non-negative JSON numbers in at most 4096 UTF-16 code units. Zero uses a dot in text. The largest value determines the scale. A zero-only array produces zero-height rectangles.

## Development

Use Node.js 24 or later and pnpm 11.28.8. Run `pnpm install --frozen-lockfile`, then `pnpm check`. Load `dist/structured-data-visualizer.js` as a custom extension. The versioned package identifier for this build is `@kubohiroya/turbowarp-structured-data-visualizer@0.5.1`. The release workflow uses npm trusted publishing for matching tags and the explicitly named release commit. No experiment libraries ship in the extension.

The chart library lives in `src/viz/`. The extension bundle and `lib-module/` include d3 modules (ISC; d3-scale-chromatic also carries the Apache-2.0 ColorBrewer notice). Each build appends their license texts, and `pnpm check:dist` fails if a bundled package is missing from `scripts/third-party-notices.ts`.

## Block reference

<!-- BEGIN GENERATED BLOCKS -->

### `bars for array [VALUES]`

Returns a row of Unicode bars scaled to the largest array element.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `arrayBars` |
| `VALUES` | String, default: `[2,6,4,8]` |

### `SVG bars for array [VALUES]`

Returns self-contained SVG text with each bar labelled by index and value.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `arraySvg` |
| `VALUES` | String, default: `[2,6,4,8]` |

### `SVG [TYPE] chart of [DATA]`

Renders JSON data as a d3 chart and returns self-contained SVG text. Each mark has a title with its label and value.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `chartSvg` |
| `TYPE` | String, default: `bar`; menu: `bar`, `line`, `area`, `scatter`, `histogram`, `pie`, `donut`, `heatmap`, `tree`, `treemap`, `pack`, `sunburst` |
| `DATA` | String, default: `{"apples":3,"pears":5,"plums":2}` |

### `SVG [TYPE] chart of [DATA] with options [OPTIONS]`

Like the chart block, with a JSON object of options such as size, title, colours, labels, curve, stacking and number format.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `chartSvgWithOptions` |
| `TYPE` | String, default: `bar`; menu: `bar`, `line`, `area`, `scatter`, `histogram`, `pie`, `donut`, `heatmap`, `tree`, `treemap`, `pack`, `sunburst` |
| `DATA` | String, default: `{"apples":3,"pears":5,"plums":2}` |
| `OPTIONS` | String, default: `{"title":"Fruit","labels":true,"width":320,"height":200}` |

### `image URI of SVG [SVG]`

Wraps SVG text in a base64 data: URI for blocks and extensions that load images from a URL. Empty input returns an empty string.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `svgDataUri` |
| `SVG` | String, default: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 2"><rect width="1" height="1"/></svg>` |

### `sparkline of [VALUES]`

Returns one of eight Unicode levels per number, scaled from zero or the smallest negative value to the largest value.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `sparkline` |
| `VALUES` | String, default: `[3,-1,4,1,5,9,2,6]` |

### `outline of JSON [DATA]`

Returns an indented text tree of any JSON value, with one line per key, index or leaf value.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `jsonOutline` |
| `DATA` | String, default: `{"name":"Ada","langs":["en","fr"]}` |

### `[STAT] of array [VALUES]`

Returns a summary statistic of the numbers in a JSON array. Variance and deviation use n − 1. Invalid input returns an empty string.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `arrayStatistic` |
| `STAT` | String, default: `mean`; menu: `count`, `sum`, `min`, `max`, `mean`, `median`, `variance`, `deviation`, `q1`, `q3`, `range` |
| `VALUES` | String, default: `[2,6,4,8]` |

<!-- END GENERATED BLOCKS -->

## License

[MPL-2.0](LICENSE)
