# TurboWarp-Structured-Data-Visualizer

<img src="assets/block-icon.svg" alt="" width="48" height="48">

English | [日本語](README.ja.md)

Turn a JSON array of non-negative numbers into bars in a Scratch variable monitor or export a labelled SVG as text.

## Runnable sample

[Open Array bars in TurboWarp Editor](https://turbowarp.org/editor?project_url=https%3A%2F%2Fkubohiroya.github.io%2Fturbowarp-structured-data-visualizer%2Fsamples%2Farray-bars.sb3) · [Download the SB3](https://kubohiroya.github.io/turbowarp-structured-data-visualizer/samples/array-bars.sb3)

The hosted links require a Pages deployment. After loading the sandboxed extension, click the green flag. The Bars monitor shows `▂▆▄█` for `[2,6,4,8]`. [Editable project and rebuild instructions](samples/README.md).

## What it does

Connect the JSON reporter from Structured Data to either reporter, or type an array directly. The text reporter returns one Unicode symbol per element. The SVG reporter returns XML text for a consumer that displays SVG. The extension leaves the stage and the original data unchanged.

[Block documentation](https://kubohiroya.github.io/turbowarp-structured-data-visualizer/) · [Rendering comparison and measurements](https://github.com/kubohiroya/turbowarp-structured-data-visualizer/tree/main/experiment)

## Requirements and safety

The extension runs in the sandbox with no network, storage or DOM access. Use 1–64 finite, non-negative JSON numbers in at most 4096 UTF-16 code units. Other inputs return an empty string. Zero uses a dot in text. The largest value determines the scale. A zero-only array produces zero-height rectangles.

## Development

Use Node.js 24 or later and pnpm 11.28.8. Run `pnpm install --frozen-lockfile`, then `pnpm check`. Load `dist/structured-data-visualizer.js` as a custom extension. The versioned package identifier for this build is `@kubohiroya/turbowarp-structured-data-visualizer@0.4.0`. The release workflow uses npm trusted publishing for matching tags and the explicitly named release commit. No experiment libraries ship in the extension.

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

<!-- END GENERATED BLOCKS -->

## License

[MPL-2.0](LICENSE)
