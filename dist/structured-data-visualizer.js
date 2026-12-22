// Name: TurboWarp-Structured-Data-Visualizer
// ID: kubohiroyastructureddatavisualizer
// Description: Display a JSON array as a compact SVG bar chart in TurboWarp.
// By: Hiroya Kubo
// License: MPL-2.0

(function (Scratch) {
  'use strict';

// src/config.ts
var extensionConfig = Object.freeze({
	id: "kubohiroyastructureddatavisualizer",
	slug: "structured-data-visualizer",
	name: "TurboWarp-Structured-Data-Visualizer",
	description: "Display a JSON array as a compact SVG bar chart in TurboWarp.",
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
	blocks: [{
		"opcode": "arrayBars",
		"blockType": "REPORTER",
		"text": "bars for array [VALUES]",
		"description": "Returns a row of Unicode bars scaled to the largest array element.",
		"arguments": { "VALUES": {
			"type": "STRING",
			"defaultValue": "[2,6,4,8]"
		} }
	}, {
		"opcode": "arraySvg",
		"blockType": "REPORTER",
		"text": "SVG bars for array [VALUES]",
		"description": "Returns self-contained SVG text with each bar labelled by index and value.",
		"arguments": { "VALUES": {
			"type": "STRING",
			"defaultValue": "[2,6,4,8]"
		} }
	}]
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
		}
	}
};
// src/extension.ts
var blockDefinitions = block_definitions_default.blocks;
var messageId = (opcode) => extensionConfig.id + "." + opcode;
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
			blocks: blockDefinitions.map((block) => this.toScratchBlock(block))
		};
	}
	arrayBars(args) {
		return barText(parseValues(this.scratch.Cast.toString(args.VALUES)));
	}
	arraySvg(args) {
		return barSvg(parseValues(this.scratch.Cast.toString(args.VALUES)));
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
				defaultValue: argument.defaultValue
			}]))
		};
	}
};
Object.freeze({
	formatVersion: 1,
	id: extensionConfig.id,
	unsandboxed: extensionConfig.unsandboxed ? "required" : "not-needed"
});
/** The caller owns initialization order and registration; this function does not register. */
function createExtension(scratch) {
	return new StructuredDataVisualizer(scratch);
}
// src/index.ts
if (extensionConfig.unsandboxed && !Scratch.extensions.unsandboxed) throw new Error(`${extensionConfig.name} must run unsandboxed.`);
Scratch.extensions.register(createExtension(Scratch));

})(Scratch);
