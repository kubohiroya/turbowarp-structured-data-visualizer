import { C as parseJson, S as svgDataUri, _ as STATISTICS, b as statistic, g as tryRender, s as isChartType, v as outline, y as sparkline } from "./chunks/viz-DQ-kzGVP.js";
// src/config.ts
var extensionConfig = Object.freeze({
	id: "kubohiroyastructureddatavisualizer",
	slug: "structured-data-visualizer",
	name: "TurboWarp-Structured-Data-Visualizer",
	description: "Render JSON data as d3-based SVG charts, sparklines, outlines and statistics in TurboWarp.",
	author: "Hiroya Kubo",
	license: "MPL-2.0",
	unsandboxed: false,
	docsURI: "https://kubohiroya.github.io/turbowarp-structured-data-visualizer/",
	blockIconURI: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0OCA0OCI+CiAgPHJlY3QgeD0iMyIgeT0iMjMiIHdpZHRoPSIxMSIgaGVpZ2h0PSIxOSIgcng9IjIiIGZpbGw9IiMxNjg5ODAiLz4KICA8cmVjdCB4PSIxOCIgeT0iNSIgd2lkdGg9IjExIiBoZWlnaHQ9IjM3IiByeD0iMiIgZmlsbD0iIzIzNTZBNyIvPgogIDxyZWN0IHg9IjMzIiB5PSIxNSIgd2lkdGg9IjExIiBoZWlnaHQ9IjI3IiByeD0iMiIgZmlsbD0iI0QzNkUxNCIvPgo8L3N2Zz4K"
});
// src/chart.ts
/** The reporter accepts the JSON text returned by Structured Data. No registry or DOM is needed. */
function parseValues(input) {
	if (input.length > 4096) return [];
	try {
		const data = JSON.parse(input);
		if (Array.isArray(data) && data.length <= 64 && data.every((value) => Number.isFinite(value) && value >= 0)) return data;
	} catch {}
	return [];
}
function barText(values) {
	const max = Math.max(0, ...values);
	return values.map((v) => v === 0 ? "·" : "▁▂▃▄▅▆▇█"[Math.max(0, Math.ceil(v / max * 8) - 1)]).join("");
}
function barSvg(values) {
	if (!values.length) return "";
	const max = Math.max(...values);
	const bars = values.map((v, i) => {
		const height = max === 0 ? 0 : Math.round(v / max * 80);
		return `<rect x="${i * 16 + 2}" y="${84 - height}" width="12" height="${height}" fill="#2356A7"><title>[${i}] ${v}</title></rect>`;
	});
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${values.length * 16} 88" role="img"><title>${values.join(", ")}</title>${bars.join("")}</svg>`;
}
var block_definitions_default = {
	extensionName: "TurboWarp-Structured-Data-Visualizer",
	blocks: [
		{
			"opcode": "arrayBars",
			"blockType": "REPORTER",
			"text": "bars for array [VALUES]",
			"description": "Returns a row of Unicode bars scaled to the largest array element.",
			"arguments": { "VALUES": {
				"type": "STRING",
				"defaultValue": "[2,6,4,8]"
			} }
		},
		{
			"opcode": "arraySvg",
			"blockType": "REPORTER",
			"text": "SVG bars for array [VALUES]",
			"description": "Returns self-contained SVG text with each bar labelled by index and value.",
			"arguments": { "VALUES": {
				"type": "STRING",
				"defaultValue": "[2,6,4,8]"
			} }
		},
		{
			"opcode": "chartSvg",
			"blockType": "REPORTER",
			"text": "SVG [TYPE] chart of [DATA]",
			"description": "Renders JSON data as a d3 chart and returns self-contained SVG text. Each mark has a title with its label and value.",
			"arguments": {
				"TYPE": {
					"type": "STRING",
					"defaultValue": "bar",
					"menu": "chartTypes"
				},
				"DATA": {
					"type": "STRING",
					"defaultValue": "{\"apples\":3,\"pears\":5,\"plums\":2}"
				}
			}
		},
		{
			"opcode": "chartSvgWithOptions",
			"blockType": "REPORTER",
			"text": "SVG [TYPE] chart of [DATA] with options [OPTIONS]",
			"description": "Like the chart block, with a JSON object of options such as size, title, colours, labels, curve, stacking and number format.",
			"arguments": {
				"TYPE": {
					"type": "STRING",
					"defaultValue": "bar",
					"menu": "chartTypes"
				},
				"DATA": {
					"type": "STRING",
					"defaultValue": "{\"apples\":3,\"pears\":5,\"plums\":2}"
				},
				"OPTIONS": {
					"type": "STRING",
					"defaultValue": "{\"title\":\"Fruit\",\"labels\":true,\"width\":320,\"height\":200}"
				}
			}
		},
		{
			"opcode": "svgDataUri",
			"blockType": "REPORTER",
			"text": "image URI of SVG [SVG]",
			"description": "Wraps SVG text in a base64 data: URI for blocks and extensions that load images from a URL. Empty input returns an empty string.",
			"arguments": { "SVG": {
				"type": "STRING",
				"defaultValue": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 2 2\"><rect width=\"1\" height=\"1\"/></svg>"
			} }
		},
		{
			"opcode": "sparkline",
			"blockType": "REPORTER",
			"text": "sparkline of [VALUES]",
			"description": "Returns one of eight Unicode levels per number, scaled from zero or the smallest negative value to the largest value.",
			"arguments": { "VALUES": {
				"type": "STRING",
				"defaultValue": "[3,-1,4,1,5,9,2,6]"
			} }
		},
		{
			"opcode": "jsonOutline",
			"blockType": "REPORTER",
			"text": "outline of JSON [DATA]",
			"description": "Returns an indented text tree of any JSON value, with one line per key, index or leaf value.",
			"arguments": { "DATA": {
				"type": "STRING",
				"defaultValue": "{\"name\":\"Ada\",\"langs\":[\"en\",\"fr\"]}"
			} }
		},
		{
			"opcode": "arrayStatistic",
			"blockType": "REPORTER",
			"text": "[STAT] of array [VALUES]",
			"description": "Returns a summary statistic of the numbers in a JSON array. Variance and deviation use n − 1. Invalid input returns an empty string.",
			"arguments": {
				"STAT": {
					"type": "STRING",
					"defaultValue": "mean",
					"menu": "statistics"
				},
				"VALUES": {
					"type": "STRING",
					"defaultValue": "[2,6,4,8]"
				}
			}
		}
	],
	menus: {
		"chartTypes": {
			"acceptReporters": true,
			"items": [
				"bar",
				"line",
				"area",
				"scatter",
				"histogram",
				"pie",
				"donut",
				"heatmap",
				"tree",
				"treemap",
				"pack",
				"sunburst"
			]
		},
		"statistics": {
			"acceptReporters": true,
			"items": [
				"count",
				"sum",
				"min",
				"max",
				"mean",
				"median",
				"variance",
				"deviation",
				"q1",
				"q3",
				"range"
			]
		}
	}
};
var ja_default = {
	extensionName: "構造化データの可視化",
	blocks: {
		"arrayBars": {
			"text": "配列 [VALUES] の棒グラフ",
			"description": "最大値を8段階の最上段に置き、0は中点で表します。変数に入れると ▂▆▄█ と表示されます。"
		},
		"arraySvg": {
			"text": "配列 [VALUES] の棒グラフのSVG",
			"description": "0始まりの添字と値を各棒のタイトルに含めたSVG文字列を返します。表示にはSVGに対応した機能を使います。"
		},
		"chartSvg": {
			"text": "[DATA] の [TYPE] グラフのSVG",
			"description": "JSONデータをd3でグラフにし、単独で表示できるSVG文字列を返します。各図形のタイトルにラベルと値を含めます。"
		},
		"chartSvgWithOptions": {
			"text": "[DATA] の [TYPE] グラフのSVG（オプション [OPTIONS] ）",
			"description": "グラフのSVGブロックに、大きさ・タイトル・色・ラベル・曲線・積み上げ・数値書式などを指定するJSONオブジェクトを加えます。"
		},
		"svgDataUri": {
			"text": "SVG [SVG] の画像URI",
			"description": "SVG文字列をbase64のdata: URIに変換します。URLから画像を読み込むブロックや拡張機能に渡せます。空の入力では空文字列を返します。"
		},
		"sparkline": {
			"text": "[VALUES] のスパークライン",
			"description": "各数値を8段階のUnicode文字で表します。0または最小の負の値から最大値までを目盛りとします。"
		},
		"jsonOutline": {
			"text": "JSON [DATA] のアウトライン",
			"description": "任意のJSON値を、キー・添字・値ごとに1行の字下げしたテキストの木で返します。"
		},
		"arrayStatistic": {
			"text": "配列 [VALUES] の [STAT]",
			"description": "JSON配列の数値の要約統計量を返します。分散と標準偏差はn − 1で割ります。不正な入力では空文字列を返します。"
		}
	}
};
// src/extension.ts
var blockDefinitions = block_definitions_default.blocks;
var menuDefinitions = block_definitions_default.menus;
var messageId = (opcode) => extensionConfig.id + "." + opcode;
/** Reporters must never interrupt a running project, so every failure becomes an empty string. */
function quietly(work) {
	try {
		return work();
	} catch {
		return "";
	}
}
var StructuredDataVisualizer = class {
	constructor(scratch) {
		this.scratch = scratch;
		scratch.translate.setup?.({ ja: {
			[messageId("name")]: ja_default.extensionName,
			...Object.fromEntries(Object.entries(ja_default.blocks).map(([opcode, value]) => [messageId(opcode), value.text]))
		} });
	}
	getInfo() {
		return {
			id: extensionConfig.id,
			name: this.scratch.translate({
				id: messageId("name"),
				default: block_definitions_default.extensionName
			}),
			docsURI: extensionConfig.docsURI,
			blockIconURI: extensionConfig.blockIconURI,
			blocks: blockDefinitions.map((block) => this.toScratchBlock(block)),
			menus: Object.fromEntries(Object.entries(menuDefinitions).map(([id, menu]) => [id, {
				acceptReporters: menu.acceptReporters,
				items: [...menu.items]
			}]))
		};
	}
	arrayBars(args) {
		return barText(parseValues(this.scratch.Cast.toString(args.VALUES)));
	}
	arraySvg(args) {
		return barSvg(parseValues(this.scratch.Cast.toString(args.VALUES)));
	}
	chartSvg(args) {
		return this.chart(args.TYPE, args.DATA, "");
	}
	chartSvgWithOptions(args) {
		return this.chart(args.TYPE, args.DATA, this.scratch.Cast.toString(args.OPTIONS));
	}
	svgDataUri(args) {
		const svg = this.scratch.Cast.toString(args.SVG).trim();
		return /^<svg[\s>]/u.test(svg) && svg.endsWith("</svg>") ? svgDataUri(svg) : "";
	}
	sparkline(args) {
		return quietly(() => sparkline(parseJson(this.scratch.Cast.toString(args.VALUES))));
	}
	jsonOutline(args) {
		return quietly(() => outline(parseJson(this.scratch.Cast.toString(args.DATA))));
	}
	arrayStatistic(args) {
		const stat = this.scratch.Cast.toString(args.STAT).trim().toLowerCase();
		if (!STATISTICS.includes(stat)) return "";
		return quietly(() => statistic(parseJson(this.scratch.Cast.toString(args.VALUES)), stat));
	}
	chart(type, data, options) {
		const name = this.scratch.Cast.toString(type).trim().toLowerCase();
		if (!isChartType(name)) return "";
		return quietly(() => tryRender({
			type: name,
			data: this.scratch.Cast.toString(data),
			options
		}));
	}
	toScratchBlock(block) {
		return {
			opcode: block.opcode,
			blockType: this.scratch.BlockType[block.blockType],
			text: this.scratch.translate({
				id: messageId(block.opcode),
				default: block.text
			}),
			arguments: Object.fromEntries(Object.entries(block.arguments).map(([name, argument]) => [name, {
				type: this.scratch.ArgumentType[argument.type],
				defaultValue: argument.defaultValue,
				...argument.menu === void 0 ? {} : { menu: argument.menu }
			}]))
		};
	}
};
// src/bundle-module.ts
/** Readable before any host API is available. */
var bundleModuleMetadata = Object.freeze({
	formatVersion: 1,
	id: extensionConfig.id,
	unsandboxed: extensionConfig.unsandboxed ? "required" : "not-needed"
});
/** The caller owns initialization order and registration; this function does not register. */
function createExtension(scratch) {
	return new StructuredDataVisualizer(scratch);
}
export { bundleModuleMetadata, createExtension };
