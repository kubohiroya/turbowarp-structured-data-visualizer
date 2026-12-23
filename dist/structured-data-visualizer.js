// Name: TurboWarp-Structured-Data-Visualizer
// ID: kubohiroyastructureddatavisualizer
// Description: Render JSON data as d3-based SVG charts, sparklines, outlines and statistics in TurboWarp.
// By: Hiroya Kubo
// License: MPL-2.0

(function (Scratch) {
  'use strict';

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
// node_modules/.pnpm/d3-array@3.2.5/node_modules/d3-array/dist/d3-array.mjs
function ascending(a, b) {
	return a == null || b == null ? NaN : a < b ? -1 : a > b ? 1 : a >= b ? 0 : NaN;
}
function descending(a, b) {
	return a == null || b == null ? NaN : b < a ? -1 : b > a ? 1 : b >= a ? 0 : NaN;
}
function bisector(f) {
	let compare1, compare2, delta;
	if (f.length !== 2) {
		compare1 = ascending;
		compare2 = (d, x) => ascending(f(d), x);
		delta = (d, x) => f(d) - x;
	} else {
		compare1 = f === ascending || f === descending ? f : zero$1;
		compare2 = f;
		delta = f;
	}
	function left(a, x, lo = 0, hi = a.length) {
		if (lo < hi) {
			if (compare1(x, x) !== 0) return hi;
			do {
				const mid = lo + hi >>> 1;
				if (compare2(a[mid], x) < 0) lo = mid + 1;
				else hi = mid;
			} while (lo < hi);
		}
		return lo;
	}
	function right(a, x, lo = 0, hi = a.length) {
		if (lo < hi) {
			if (compare1(x, x) !== 0) return hi;
			do {
				const mid = lo + hi >>> 1;
				if (compare2(a[mid], x) <= 0) lo = mid + 1;
				else hi = mid;
			} while (lo < hi);
		}
		return lo;
	}
	function center(a, x, lo = 0, hi = a.length) {
		const i = left(a, x, lo, hi - 1);
		return i > lo && delta(a[i - 1], x) > -delta(a[i], x) ? i - 1 : i;
	}
	return {
		left,
		center,
		right
	};
}
function zero$1() {
	return 0;
}
function number$3(x) {
	return x === null ? NaN : +x;
}
function* numbers(values, valueof) {
	if (valueof === void 0) {
		for (let value of values) if (value != null && (value = +value) >= value) yield value;
	} else {
		let index = -1;
		for (let value of values) if ((value = valueof(value, ++index, values)) != null && (value = +value) >= value) yield value;
	}
}
var ascendingBisect = bisector(ascending);
var bisectRight = ascendingBisect.right;
ascendingBisect.left;
bisector(number$3).center;
function count$1(values, valueof) {
	let count = 0;
	if (valueof === void 0) {
		for (let value of values) if (value != null && (value = +value) >= value) ++count;
	} else {
		let index = -1;
		for (let value of values) if ((value = valueof(value, ++index, values)) != null && (value = +value) >= value) ++count;
	}
	return count;
}
function variance(values, valueof) {
	let count = 0;
	let delta;
	let mean = 0;
	let sum = 0;
	if (valueof === void 0) {
		for (let value of values) if (value != null && (value = +value) >= value) {
			delta = value - mean;
			mean += delta / ++count;
			sum += delta * (value - mean);
		}
	} else {
		let index = -1;
		for (let value of values) if ((value = valueof(value, ++index, values)) != null && (value = +value) >= value) {
			delta = value - mean;
			mean += delta / ++count;
			sum += delta * (value - mean);
		}
	}
	if (count > 1) return sum / (count - 1);
}
function deviation(values, valueof) {
	const v = variance(values, valueof);
	return v ? Math.sqrt(v) : v;
}
function extent(values, valueof) {
	let min;
	let max;
	if (valueof === void 0) {
		for (const value of values) if (value != null) {
			if (min === void 0) {
				if (value >= value) min = max = value;
			} else {
				if (min > value) min = value;
				if (max < value) max = value;
			}
		}
	} else {
		let index = -1;
		for (let value of values) if ((value = valueof(value, ++index, values)) != null) {
			if (min === void 0) {
				if (value >= value) min = max = value;
			} else {
				if (min > value) min = value;
				if (max < value) max = value;
			}
		}
	}
	return [min, max];
}
var InternMap = class extends Map {
	constructor(entries, key = keyof) {
		super();
		Object.defineProperties(this, {
			_intern: { value: /* @__PURE__ */ new Map() },
			_key: { value: key }
		});
		if (entries != null) for (const [key, value] of entries) this.set(key, value);
	}
	get(key) {
		return super.get(intern_get(this, key));
	}
	has(key) {
		return super.has(intern_get(this, key));
	}
	set(key, value) {
		return super.set(intern_set(this, key), value);
	}
	delete(key) {
		return super.delete(intern_delete(this, key));
	}
};
function intern_get({ _intern, _key }, value) {
	const key = _key(value);
	return _intern.has(key) ? _intern.get(key) : value;
}
function intern_set({ _intern, _key }, value) {
	const key = _key(value);
	if (_intern.has(key)) return _intern.get(key);
	_intern.set(key, value);
	return value;
}
function intern_delete({ _intern, _key }, value) {
	const key = _key(value);
	if (_intern.has(key)) {
		value = _intern.get(key);
		_intern.delete(key);
	}
	return value;
}
function keyof(value) {
	return value !== null && typeof value === "object" ? value.valueOf() : value;
}
function identity$4(x) {
	return x;
}
function group(values, ...keys) {
	return nest(values, identity$4, identity$4, keys);
}
function nest(values, map, reduce, keys) {
	return (function regroup(values, i) {
		if (i >= keys.length) return reduce(values);
		const groups = new InternMap();
		const keyof = keys[i++];
		let index = -1;
		for (const value of values) {
			const key = keyof(value, ++index, values);
			const group = groups.get(key);
			if (group) group.push(value);
			else groups.set(key, [value]);
		}
		for (const [key, values] of groups) groups.set(key, regroup(values, i));
		return map(groups);
	})(values, 0);
}
function compareDefined(compare = ascending) {
	if (compare === ascending) return ascendingDefined;
	if (typeof compare !== "function") throw new TypeError("compare is not a function");
	return (a, b) => {
		const x = compare(a, b);
		if (x || x === 0) return x;
		return (compare(b, b) === 0) - (compare(a, a) === 0);
	};
}
function ascendingDefined(a, b) {
	return (a == null || !(a >= a)) - (b == null || !(b >= b)) || (a < b ? -1 : a > b ? 1 : 0);
}
var slice$1 = Array.prototype.slice;
function constant$2(x) {
	return () => x;
}
var e10 = Math.sqrt(50);
var e5 = Math.sqrt(10);
var e2 = Math.sqrt(2);
function tickSpec(start, stop, count) {
	const step = (stop - start) / Math.max(0, count), power = Math.floor(Math.log10(step)), error = step / Math.pow(10, power), factor = error >= e10 ? 10 : error >= e5 ? 5 : error >= e2 ? 2 : 1;
	let i1, i2, inc;
	if (power < 0) {
		inc = Math.pow(10, -power) / factor;
		i1 = Math.round(start * inc);
		i2 = Math.round(stop * inc);
		if (i1 / inc < start) ++i1;
		if (i2 / inc > stop) --i2;
		inc = -inc;
	} else {
		inc = Math.pow(10, power) * factor;
		i1 = Math.round(start / inc);
		i2 = Math.round(stop / inc);
		if (i1 * inc < start) ++i1;
		if (i2 * inc > stop) --i2;
	}
	if (i2 < i1 && .5 <= count && count < 2) return tickSpec(start, stop, count * 2);
	return [
		i1,
		i2,
		inc
	];
}
function ticks(start, stop, count) {
	stop = +stop, start = +start, count = +count;
	if (!(count > 0)) return [];
	if (start === stop) return [start];
	const reverse = stop < start, [i1, i2, inc] = reverse ? tickSpec(stop, start, count) : tickSpec(start, stop, count);
	if (!(i2 >= i1)) return [];
	const n = i2 - i1 + 1, ticks = new Array(n);
	if (reverse) {
		if (inc < 0) for (let i = 0; i < n; ++i) ticks[i] = (i2 - i) / -inc;
		else for (let i = 0; i < n; ++i) ticks[i] = (i2 - i) * inc;
	} else if (inc < 0) for (let i = 0; i < n; ++i) ticks[i] = (i1 + i) / -inc;
	else for (let i = 0; i < n; ++i) ticks[i] = (i1 + i) * inc;
	return ticks;
}
function tickIncrement(start, stop, count) {
	stop = +stop, start = +start, count = +count;
	return tickSpec(start, stop, count)[2];
}
function tickStep(start, stop, count) {
	stop = +stop, start = +start, count = +count;
	const reverse = stop < start, inc = reverse ? tickIncrement(stop, start, count) : tickIncrement(start, stop, count);
	return (reverse ? -1 : 1) * (inc < 0 ? 1 / -inc : inc);
}
function nice(start, stop, count) {
	let prestep;
	while (true) {
		const step = tickIncrement(start, stop, count);
		if (step === prestep || step === 0 || !isFinite(step)) return [start, stop];
		else if (step > 0) {
			const i = Math.ceil(start / step);
			const j = Math.floor(stop / step);
			start = (i - (i * step > start)) * step;
			stop = (j + (j * step < stop)) * step;
		} else if (step < 0) {
			const s = -step;
			const i = Math.ceil(start * s);
			const j = Math.floor(stop * s);
			start = (i - (i / s > start)) / s;
			stop = (j + (j / s < stop)) / s;
		}
		prestep = step;
	}
}
function thresholdSturges(values) {
	return Math.max(1, Math.ceil(Math.log(count$1(values)) / Math.LN2) + 1);
}
function bin() {
	var value = identity$4, domain = extent, threshold = thresholdSturges;
	function histogram(data) {
		if (!Array.isArray(data)) data = Array.from(data);
		var i, n = data.length, x, step, values = new Array(n);
		for (i = 0; i < n; ++i) values[i] = value(data[i], i, data);
		var xz = domain(values), x0 = xz[0], x1 = xz[1], tz = threshold(values, x0, x1);
		if (!Array.isArray(tz)) {
			const max = x1, tn = +tz;
			if (domain === extent) [x0, x1] = nice(x0, x1, tn);
			tz = ticks(x0, x1, tn);
			if (tz[0] <= x0) step = tickIncrement(x0, x1, tn);
			if (tz[tz.length - 1] >= x1) {
				if (max >= x1 && domain === extent) {
					const step = tickIncrement(x0, x1, tn);
					if (isFinite(step)) {
						if (step > 0) x1 = (Math.floor(x1 / step) + 1) * step;
						else if (step < 0) x1 = (Math.ceil(x1 * -step) + 1) / -step;
					}
				} else tz.pop();
			}
		}
		var m = tz.length, a = 0, b = m;
		while (tz[a] <= x0) ++a;
		while (tz[b - 1] > x1) --b;
		if (a || b < m) tz = tz.slice(a, b), m = b - a;
		var bins = new Array(m + 1), bin;
		for (i = 0; i <= m; ++i) {
			bin = bins[i] = [];
			bin.x0 = i > 0 ? tz[i - 1] : x0;
			bin.x1 = i < m ? tz[i] : x1;
		}
		if (isFinite(step)) {
			if (step > 0) {
				for (i = 0; i < n; ++i) if ((x = values[i]) != null && x0 <= x && x <= x1) bins[Math.min(m, Math.floor((x - x0) / step))].push(data[i]);
			} else if (step < 0) {
				for (i = 0; i < n; ++i) if ((x = values[i]) != null && x0 <= x && x <= x1) {
					const j = Math.floor((x0 - x) * step);
					bins[Math.min(m, j + (tz[j] <= x))].push(data[i]);
				}
			}
		} else for (i = 0; i < n; ++i) if ((x = values[i]) != null && x0 <= x && x <= x1) bins[bisectRight(tz, x, 0, m)].push(data[i]);
		return bins;
	}
	histogram.value = function(_) {
		return arguments.length ? (value = typeof _ === "function" ? _ : constant$2(_), histogram) : value;
	};
	histogram.domain = function(_) {
		return arguments.length ? (domain = typeof _ === "function" ? _ : constant$2([_[0], _[1]]), histogram) : domain;
	};
	histogram.thresholds = function(_) {
		return arguments.length ? (threshold = typeof _ === "function" ? _ : constant$2(Array.isArray(_) ? slice$1.call(_) : _), histogram) : threshold;
	};
	return histogram;
}
function max$1(values, valueof) {
	let max;
	if (valueof === void 0) {
		for (const value of values) if (value != null && (max < value || max === void 0 && value >= value)) max = value;
	} else {
		let index = -1;
		for (let value of values) if ((value = valueof(value, ++index, values)) != null && (max < value || max === void 0 && value >= value)) max = value;
	}
	return max;
}
function min$1(values, valueof) {
	let min;
	if (valueof === void 0) {
		for (const value of values) if (value != null && (min > value || min === void 0 && value >= value)) min = value;
	} else {
		let index = -1;
		for (let value of values) if ((value = valueof(value, ++index, values)) != null && (min > value || min === void 0 && value >= value)) min = value;
	}
	return min;
}
function quickselect(array, k, left = 0, right = Infinity, compare) {
	k = Math.floor(k);
	left = Math.floor(Math.max(0, left));
	right = Math.floor(Math.min(array.length - 1, right));
	if (!(left <= k && k <= right)) return array;
	compare = compare === void 0 ? ascendingDefined : compareDefined(compare);
	while (right > left) {
		if (right - left > 600) {
			const n = right - left + 1;
			const m = k - left + 1;
			const z = Math.log(n);
			const s = .5 * Math.exp(2 * z / 3);
			const sd = .5 * Math.sqrt(z * s * (n - s) / n) * (m - n / 2 < 0 ? -1 : 1);
			const newLeft = Math.max(left, Math.floor(k - m * s / n + sd));
			const newRight = Math.min(right, Math.floor(k + (n - m) * s / n + sd));
			quickselect(array, k, newLeft, newRight, compare);
		}
		const t = array[k];
		let i = left;
		let j = right;
		swap(array, left, k);
		if (compare(array[right], t) > 0) swap(array, left, right);
		while (i < j) {
			swap(array, i, j), ++i, --j;
			while (compare(array[i], t) < 0) ++i;
			while (compare(array[j], t) > 0) --j;
		}
		if (compare(array[left], t) === 0) swap(array, left, j);
		else ++j, swap(array, j, right);
		if (j <= k) left = j + 1;
		if (k <= j) right = j - 1;
	}
	return array;
}
function swap(array, i, j) {
	const t = array[i];
	array[i] = array[j];
	array[j] = t;
}
function quantile(values, p, valueof) {
	values = Float64Array.from(numbers(values, valueof));
	if (!(n = values.length) || isNaN(p = +p)) return;
	if (p <= 0 || n < 2) return min$1(values);
	if (p >= 1) return max$1(values);
	var n, i = (n - 1) * p, i0 = Math.floor(i), value0 = max$1(quickselect(values, i0).subarray(0, i0 + 1));
	return value0 + (min$1(values.subarray(i0 + 1)) - value0) * (i - i0);
}
function mean(values, valueof) {
	let count = 0;
	let sum = 0;
	if (valueof === void 0) {
		for (let value of values) if (value != null && (value = +value) >= value) ++count, sum += value;
	} else {
		let index = -1;
		for (let value of values) if ((value = valueof(value, ++index, values)) != null && (value = +value) >= value) ++count, sum += value;
	}
	if (count) return sum / count;
}
function median(values, valueof) {
	return quantile(values, .5, valueof);
}
function range(start, stop, step) {
	start = +start, stop = +stop, step = (n = arguments.length) < 2 ? (stop = start, start = 0, 1) : n < 3 ? 1 : +step;
	var i = -1, n = Math.max(0, Math.ceil((stop - start) / step)) | 0, range = new Array(n);
	while (++i < n) range[i] = start + i * step;
	return range;
}
function sum(values, valueof) {
	let sum = 0;
	if (valueof === void 0) {
		for (let value of values) if (value = +value) sum += value;
	} else {
		let index = -1;
		for (let value of values) if (value = +valueof(value, ++index, values)) sum += value;
	}
	return sum;
}
// node_modules/.pnpm/d3-color@3.1.1/node_modules/d3-color/dist/d3-color.mjs
function define(constructor, factory, prototype) {
	constructor.prototype = factory.prototype = prototype;
	prototype.constructor = constructor;
}
function extend(parent, definition) {
	var prototype = Object.create(parent.prototype);
	for (var key in definition) prototype[key] = definition[key];
	return prototype;
}
function Color() {}
var darker = .7;
var brighter = 1 / darker;
var reI = "\\s*([+-]?\\d+)\\s*";
var reN = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*";
var reP = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*";
var reHex = /^#([0-9a-f]{3,8})$/;
var reRgbInteger = new RegExp(`^rgb\\(${reI},${reI},${reI}\\)$`);
var reRgbPercent = new RegExp(`^rgb\\(${reP},${reP},${reP}\\)$`);
var reRgbaInteger = new RegExp(`^rgba\\(${reI},${reI},${reI},${reN}\\)$`);
var reRgbaPercent = new RegExp(`^rgba\\(${reP},${reP},${reP},${reN}\\)$`);
var reHslPercent = new RegExp(`^hsl\\(${reN},${reP},${reP}\\)$`);
var reHslaPercent = new RegExp(`^hsla\\(${reN},${reP},${reP},${reN}\\)$`);
var named = {
	aliceblue: 15792383,
	antiquewhite: 16444375,
	aqua: 65535,
	aquamarine: 8388564,
	azure: 15794175,
	beige: 16119260,
	bisque: 16770244,
	black: 0,
	blanchedalmond: 16772045,
	blue: 255,
	blueviolet: 9055202,
	brown: 10824234,
	burlywood: 14596231,
	cadetblue: 6266528,
	chartreuse: 8388352,
	chocolate: 13789470,
	coral: 16744272,
	cornflowerblue: 6591981,
	cornsilk: 16775388,
	crimson: 14423100,
	cyan: 65535,
	darkblue: 139,
	darkcyan: 35723,
	darkgoldenrod: 12092939,
	darkgray: 11119017,
	darkgreen: 25600,
	darkgrey: 11119017,
	darkkhaki: 12433259,
	darkmagenta: 9109643,
	darkolivegreen: 5597999,
	darkorange: 16747520,
	darkorchid: 10040012,
	darkred: 9109504,
	darksalmon: 15308410,
	darkseagreen: 9419919,
	darkslateblue: 4734347,
	darkslategray: 3100495,
	darkslategrey: 3100495,
	darkturquoise: 52945,
	darkviolet: 9699539,
	deeppink: 16716947,
	deepskyblue: 49151,
	dimgray: 6908265,
	dimgrey: 6908265,
	dodgerblue: 2003199,
	firebrick: 11674146,
	floralwhite: 16775920,
	forestgreen: 2263842,
	fuchsia: 16711935,
	gainsboro: 14474460,
	ghostwhite: 16316671,
	gold: 16766720,
	goldenrod: 14329120,
	gray: 8421504,
	green: 32768,
	greenyellow: 11403055,
	grey: 8421504,
	honeydew: 15794160,
	hotpink: 16738740,
	indianred: 13458524,
	indigo: 4915330,
	ivory: 16777200,
	khaki: 15787660,
	lavender: 15132410,
	lavenderblush: 16773365,
	lawngreen: 8190976,
	lemonchiffon: 16775885,
	lightblue: 11393254,
	lightcoral: 15761536,
	lightcyan: 14745599,
	lightgoldenrodyellow: 16448210,
	lightgray: 13882323,
	lightgreen: 9498256,
	lightgrey: 13882323,
	lightpink: 16758465,
	lightsalmon: 16752762,
	lightseagreen: 2142890,
	lightskyblue: 8900346,
	lightslategray: 7833753,
	lightslategrey: 7833753,
	lightsteelblue: 11584734,
	lightyellow: 16777184,
	lime: 65280,
	limegreen: 3329330,
	linen: 16445670,
	magenta: 16711935,
	maroon: 8388608,
	mediumaquamarine: 6737322,
	mediumblue: 205,
	mediumorchid: 12211667,
	mediumpurple: 9662683,
	mediumseagreen: 3978097,
	mediumslateblue: 8087790,
	mediumspringgreen: 64154,
	mediumturquoise: 4772300,
	mediumvioletred: 13047173,
	midnightblue: 1644912,
	mintcream: 16121850,
	mistyrose: 16770273,
	moccasin: 16770229,
	navajowhite: 16768685,
	navy: 128,
	oldlace: 16643558,
	olive: 8421376,
	olivedrab: 7048739,
	orange: 16753920,
	orangered: 16729344,
	orchid: 14315734,
	palegoldenrod: 15657130,
	palegreen: 10025880,
	paleturquoise: 11529966,
	palevioletred: 14381203,
	papayawhip: 16773077,
	peachpuff: 16767673,
	peru: 13468991,
	pink: 16761035,
	plum: 14524637,
	powderblue: 11591910,
	purple: 8388736,
	rebeccapurple: 6697881,
	red: 16711680,
	rosybrown: 12357519,
	royalblue: 4286945,
	saddlebrown: 9127187,
	salmon: 16416882,
	sandybrown: 16032864,
	seagreen: 3050327,
	seashell: 16774638,
	sienna: 10506797,
	silver: 12632256,
	skyblue: 8900331,
	slateblue: 6970061,
	slategray: 7372944,
	slategrey: 7372944,
	snow: 16775930,
	springgreen: 65407,
	steelblue: 4620980,
	tan: 13808780,
	teal: 32896,
	thistle: 14204888,
	tomato: 16737095,
	turquoise: 4251856,
	violet: 15631086,
	wheat: 16113331,
	white: 16777215,
	whitesmoke: 16119285,
	yellow: 16776960,
	yellowgreen: 10145074
};
define(Color, color$1, {
	copy(channels) {
		return Object.assign(new this.constructor(), this, channels);
	},
	displayable() {
		return this.rgb().displayable();
	},
	hex: color_formatHex,
	formatHex: color_formatHex,
	formatHex8: color_formatHex8,
	formatHsl: color_formatHsl,
	formatRgb: color_formatRgb,
	toString: color_formatRgb
});
function color_formatHex() {
	return this.rgb().formatHex();
}
function color_formatHex8() {
	return this.rgb().formatHex8();
}
function color_formatHsl() {
	return hslConvert(this).formatHsl();
}
function color_formatRgb() {
	return this.rgb().formatRgb();
}
function color$1(format) {
	var m, l;
	format = (format + "").trim().toLowerCase();
	return (m = reHex.exec(format)) ? (l = m[1].length, m = parseInt(m[1], 16), l === 6 ? rgbn(m) : l === 3 ? new Rgb(m >> 8 & 15 | m >> 4 & 240, m >> 4 & 15 | m & 240, (m & 15) << 4 | m & 15, 1) : l === 8 ? rgba(m >> 24 & 255, m >> 16 & 255, m >> 8 & 255, (m & 255) / 255) : l === 4 ? rgba(m >> 12 & 15 | m >> 8 & 240, m >> 8 & 15 | m >> 4 & 240, m >> 4 & 15 | m & 240, ((m & 15) << 4 | m & 15) / 255) : null) : (m = reRgbInteger.exec(format)) ? new Rgb(m[1], m[2], m[3], 1) : (m = reRgbPercent.exec(format)) ? new Rgb(m[1] * 255 / 100, m[2] * 255 / 100, m[3] * 255 / 100, 1) : (m = reRgbaInteger.exec(format)) ? rgba(m[1], m[2], m[3], m[4]) : (m = reRgbaPercent.exec(format)) ? rgba(m[1] * 255 / 100, m[2] * 255 / 100, m[3] * 255 / 100, m[4]) : (m = reHslPercent.exec(format)) ? hsla(m[1], m[2] / 100, m[3] / 100, 1) : (m = reHslaPercent.exec(format)) ? hsla(m[1], m[2] / 100, m[3] / 100, m[4]) : named.hasOwnProperty(format) ? rgbn(named[format]) : format === "transparent" ? new Rgb(NaN, NaN, NaN, 0) : null;
}
function rgbn(n) {
	return new Rgb(n >> 16 & 255, n >> 8 & 255, n & 255, 1);
}
function rgba(r, g, b, a) {
	if (a <= 0) r = g = b = NaN;
	return new Rgb(r, g, b, a);
}
function rgbConvert(o) {
	if (!(o instanceof Color)) o = color$1(o);
	if (!o) return new Rgb();
	o = o.rgb();
	return new Rgb(o.r, o.g, o.b, o.opacity);
}
function rgb$1(r, g, b, opacity) {
	return arguments.length === 1 ? rgbConvert(r) : new Rgb(r, g, b, opacity == null ? 1 : opacity);
}
function Rgb(r, g, b, opacity) {
	this.r = +r;
	this.g = +g;
	this.b = +b;
	this.opacity = +opacity;
}
define(Rgb, rgb$1, extend(Color, {
	brighter(k) {
		k = k == null ? brighter : Math.pow(brighter, k);
		return new Rgb(this.r * k, this.g * k, this.b * k, this.opacity);
	},
	darker(k) {
		k = k == null ? darker : Math.pow(darker, k);
		return new Rgb(this.r * k, this.g * k, this.b * k, this.opacity);
	},
	rgb() {
		return this;
	},
	clamp() {
		return new Rgb(clampi(this.r), clampi(this.g), clampi(this.b), clampa(this.opacity));
	},
	displayable() {
		return -.5 <= this.r && this.r < 255.5 && -.5 <= this.g && this.g < 255.5 && -.5 <= this.b && this.b < 255.5 && 0 <= this.opacity && this.opacity <= 1;
	},
	hex: rgb_formatHex,
	formatHex: rgb_formatHex,
	formatHex8: rgb_formatHex8,
	formatRgb: rgb_formatRgb,
	toString: rgb_formatRgb
}));
function rgb_formatHex() {
	return `#${hex(this.r)}${hex(this.g)}${hex(this.b)}`;
}
function rgb_formatHex8() {
	return `#${hex(this.r)}${hex(this.g)}${hex(this.b)}${hex((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
}
function rgb_formatRgb() {
	const a = clampa(this.opacity);
	return `${a === 1 ? "rgb(" : "rgba("}${clampi(this.r)}, ${clampi(this.g)}, ${clampi(this.b)}${a === 1 ? ")" : `, ${a})`}`;
}
function clampa(opacity) {
	return isNaN(opacity) ? 1 : Math.max(0, Math.min(1, opacity));
}
function clampi(value) {
	return Math.max(0, Math.min(255, Math.round(value) || 0));
}
function hex(value) {
	value = clampi(value);
	return (value < 16 ? "0" : "") + value.toString(16);
}
function hsla(h, s, l, a) {
	if (a <= 0) h = s = l = NaN;
	else if (l <= 0 || l >= 1) h = s = NaN;
	else if (s <= 0) h = NaN;
	return new Hsl(h, s, l, a);
}
function hslConvert(o) {
	if (o instanceof Hsl) return new Hsl(o.h, o.s, o.l, o.opacity);
	if (!(o instanceof Color)) o = color$1(o);
	if (!o) return new Hsl();
	if (o instanceof Hsl) return o;
	o = o.rgb();
	var r = o.r / 255, g = o.g / 255, b = o.b / 255, min = Math.min(r, g, b), max = Math.max(r, g, b), h = NaN, s = max - min, l = (max + min) / 2;
	if (s) {
		if (r === max) h = (g - b) / s + (g < b) * 6;
		else if (g === max) h = (b - r) / s + 2;
		else h = (r - g) / s + 4;
		s /= l < .5 ? max + min : 2 - max - min;
		h *= 60;
	} else s = l > 0 && l < 1 ? 0 : h;
	return new Hsl(h, s, l, o.opacity);
}
function hsl$1(h, s, l, opacity) {
	return arguments.length === 1 ? hslConvert(h) : new Hsl(h, s, l, opacity == null ? 1 : opacity);
}
function Hsl(h, s, l, opacity) {
	this.h = +h;
	this.s = +s;
	this.l = +l;
	this.opacity = +opacity;
}
define(Hsl, hsl$1, extend(Color, {
	brighter(k) {
		k = k == null ? brighter : Math.pow(brighter, k);
		return new Hsl(this.h, this.s, this.l * k, this.opacity);
	},
	darker(k) {
		k = k == null ? darker : Math.pow(darker, k);
		return new Hsl(this.h, this.s, this.l * k, this.opacity);
	},
	rgb() {
		var h = this.h % 360 + (this.h < 0) * 360, s = isNaN(h) || isNaN(this.s) ? 0 : this.s, l = this.l, m2 = l + (l < .5 ? l : 1 - l) * s, m1 = 2 * l - m2;
		return new Rgb(hsl2rgb(h >= 240 ? h - 240 : h + 120, m1, m2), hsl2rgb(h, m1, m2), hsl2rgb(h < 120 ? h + 240 : h - 120, m1, m2), this.opacity);
	},
	clamp() {
		return new Hsl(clamph(this.h), clampt(this.s), clampt(this.l), clampa(this.opacity));
	},
	displayable() {
		return (0 <= this.s && this.s <= 1 || isNaN(this.s)) && 0 <= this.l && this.l <= 1 && 0 <= this.opacity && this.opacity <= 1;
	},
	formatHsl() {
		const a = clampa(this.opacity);
		return `${a === 1 ? "hsl(" : "hsla("}${clamph(this.h)}, ${clampt(this.s) * 100}%, ${clampt(this.l) * 100}%${a === 1 ? ")" : `, ${a})`}`;
	}
}));
function clamph(value) {
	value = (value || 0) % 360;
	return value < 0 ? value + 360 : value;
}
function clampt(value) {
	return Math.max(0, Math.min(1, value || 0));
}
function hsl2rgb(h, m1, m2) {
	return (h < 60 ? m1 + (m2 - m1) * h / 60 : h < 180 ? m2 : h < 240 ? m1 + (m2 - m1) * (240 - h) / 60 : m1) * 255;
}
var radians = Math.PI / 180;
var degrees$1 = 180 / Math.PI;
var K = 18;
var Xn = .96422;
var Yn = 1;
var Zn = .82521;
var t0 = 4 / 29;
var t1 = 6 / 29;
var t2 = 3 * t1 * t1;
var t3 = t1 * t1 * t1;
function labConvert(o) {
	if (o instanceof Lab) return new Lab(o.l, o.a, o.b, o.opacity);
	if (o instanceof Hcl) return hcl2lab(o);
	if (!(o instanceof Rgb)) o = rgbConvert(o);
	var r = rgb2lrgb(o.r), g = rgb2lrgb(o.g), b = rgb2lrgb(o.b), y = xyz2lab((.2225045 * r + .7168786 * g + .0606169 * b) / Yn), x, z;
	if (r === g && g === b) x = z = y;
	else {
		x = xyz2lab((.4360747 * r + .3850649 * g + .1430804 * b) / Xn);
		z = xyz2lab((.0139322 * r + .0971045 * g + .7141733 * b) / Zn);
	}
	return new Lab(116 * y - 16, 500 * (x - y), 200 * (y - z), o.opacity);
}
function lab(l, a, b, opacity) {
	return arguments.length === 1 ? labConvert(l) : new Lab(l, a, b, opacity == null ? 1 : opacity);
}
function Lab(l, a, b, opacity) {
	this.l = +l;
	this.a = +a;
	this.b = +b;
	this.opacity = +opacity;
}
define(Lab, lab, extend(Color, {
	brighter(k) {
		return new Lab(this.l + K * (k == null ? 1 : k), this.a, this.b, this.opacity);
	},
	darker(k) {
		return new Lab(this.l - K * (k == null ? 1 : k), this.a, this.b, this.opacity);
	},
	rgb() {
		var y = (this.l + 16) / 116, x = isNaN(this.a) ? y : y + this.a / 500, z = isNaN(this.b) ? y : y - this.b / 200;
		x = Xn * lab2xyz(x);
		y = Yn * lab2xyz(y);
		z = Zn * lab2xyz(z);
		return new Rgb(lrgb2rgb(3.1338561 * x - 1.6168667 * y - .4906146 * z), lrgb2rgb(-.9787684 * x + 1.9161415 * y + .033454 * z), lrgb2rgb(.0719453 * x - .2289914 * y + 1.4052427 * z), this.opacity);
	}
}));
function xyz2lab(t) {
	return t > t3 ? Math.pow(t, 1 / 3) : t / t2 + t0;
}
function lab2xyz(t) {
	return t > t1 ? t * t * t : t2 * (t - t0);
}
function lrgb2rgb(x) {
	return 255 * (x <= .0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - .055);
}
function rgb2lrgb(x) {
	return (x /= 255) <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4);
}
function hclConvert(o) {
	if (o instanceof Hcl) return new Hcl(o.h, o.c, o.l, o.opacity);
	if (!(o instanceof Lab)) o = labConvert(o);
	if (o.a === 0 && o.b === 0) return new Hcl(NaN, 0 < o.l && o.l < 100 ? 0 : NaN, o.l, o.opacity);
	var h = Math.atan2(o.b, o.a) * degrees$1;
	return new Hcl(h < 0 ? h + 360 : h, Math.sqrt(o.a * o.a + o.b * o.b), o.l, o.opacity);
}
function hcl$1(h, c, l, opacity) {
	return arguments.length === 1 ? hclConvert(h) : new Hcl(h, c, l, opacity == null ? 1 : opacity);
}
function Hcl(h, c, l, opacity) {
	this.h = +h;
	this.c = +c;
	this.l = +l;
	this.opacity = +opacity;
}
function hcl2lab(o) {
	if (isNaN(o.h)) return new Lab(o.l, 0, 0, o.opacity);
	var h = o.h * radians;
	return new Lab(o.l, Math.cos(h) * o.c, Math.sin(h) * o.c, o.opacity);
}
define(Hcl, hcl$1, extend(Color, {
	brighter(k) {
		return new Hcl(this.h, this.c, this.l + K * (k == null ? 1 : k), this.opacity);
	},
	darker(k) {
		return new Hcl(this.h, this.c, this.l - K * (k == null ? 1 : k), this.opacity);
	},
	rgb() {
		return hcl2lab(this).rgb();
	}
}));
var A = -.14861;
var B = 1.78277;
var C = -.29227;
var D = -.90649;
var E = 1.97294;
var ED = E * D;
var EB = E * B;
var BC_DA = B * C - D * A;
function cubehelixConvert(o) {
	if (o instanceof Cubehelix) return new Cubehelix(o.h, o.s, o.l, o.opacity);
	if (!(o instanceof Rgb)) o = rgbConvert(o);
	var r = o.r / 255, g = o.g / 255, b = o.b / 255, l = (BC_DA * b + ED * r - EB * g) / (BC_DA + ED - EB), bl = b - l, k = (E * (g - l) - C * bl) / D, s = Math.sqrt(k * k + bl * bl) / (E * l * (1 - l)), h = s ? Math.atan2(k, bl) * degrees$1 - 120 : NaN;
	return new Cubehelix(h < 0 ? h + 360 : h, s, l, o.opacity);
}
function cubehelix$1(h, s, l, opacity) {
	return arguments.length === 1 ? cubehelixConvert(h) : new Cubehelix(h, s, l, opacity == null ? 1 : opacity);
}
function Cubehelix(h, s, l, opacity) {
	this.h = +h;
	this.s = +s;
	this.l = +l;
	this.opacity = +opacity;
}
define(Cubehelix, cubehelix$1, extend(Color, {
	brighter(k) {
		k = k == null ? brighter : Math.pow(brighter, k);
		return new Cubehelix(this.h, this.s, this.l * k, this.opacity);
	},
	darker(k) {
		k = k == null ? darker : Math.pow(darker, k);
		return new Cubehelix(this.h, this.s, this.l * k, this.opacity);
	},
	rgb() {
		var h = isNaN(this.h) ? 0 : (this.h + 120) * radians, l = +this.l, a = isNaN(this.s) ? 0 : this.s * l * (1 - l), cosh = Math.cos(h), sinh = Math.sin(h);
		return new Rgb(255 * (l + a * (A * cosh + B * sinh)), 255 * (l + a * (C * cosh + D * sinh)), 255 * (l + a * (E * cosh)), this.opacity);
	}
}));
// node_modules/.pnpm/d3-interpolate@3.0.2/node_modules/d3-interpolate/dist/d3-interpolate.mjs
function basis$2(t1, v0, v1, v2, v3) {
	var t2 = t1 * t1, t3 = t2 * t1;
	return ((1 - 3 * t1 + 3 * t2 - t3) * v0 + (4 - 6 * t2 + 3 * t3) * v1 + (1 + 3 * t1 + 3 * t2 - 3 * t3) * v2 + t3 * v3) / 6;
}
function basis$1(values) {
	var n = values.length - 1;
	return function(t) {
		var i = t <= 0 ? t = 0 : t >= 1 ? (t = 1, n - 1) : Math.floor(t * n), v1 = values[i], v2 = values[i + 1], v0 = i > 0 ? values[i - 1] : 2 * v1 - v2, v3 = i < n - 1 ? values[i + 2] : 2 * v2 - v1;
		return basis$2((t - i / n) * n, v0, v1, v2, v3);
	};
}
var constant$1 = (x) => () => x;
function linear$1(a, d) {
	return function(t) {
		return a + t * d;
	};
}
function exponential(a, b, y) {
	return a = Math.pow(a, y), b = Math.pow(b, y) - a, y = 1 / y, function(t) {
		return Math.pow(a + t * b, y);
	};
}
function hue$1(a, b) {
	var d = b - a;
	return d ? linear$1(a, d > 180 || d < -180 ? d - 360 * Math.round(d / 360) : d) : constant$1(isNaN(a) ? b : a);
}
function gamma(y) {
	return (y = +y) === 1 ? nogamma : function(a, b) {
		return b - a ? exponential(a, b, y) : constant$1(isNaN(a) ? b : a);
	};
}
function nogamma(a, b) {
	var d = b - a;
	return d ? linear$1(a, d) : constant$1(isNaN(a) ? b : a);
}
var rgb = (function rgbGamma(y) {
	var color = gamma(y);
	function rgb(start, end) {
		var r = color((start = rgb$1(start)).r, (end = rgb$1(end)).r), g = color(start.g, end.g), b = color(start.b, end.b), opacity = nogamma(start.opacity, end.opacity);
		return function(t) {
			start.r = r(t);
			start.g = g(t);
			start.b = b(t);
			start.opacity = opacity(t);
			return start + "";
		};
	}
	rgb.gamma = rgbGamma;
	return rgb;
})(1);
function rgbSpline(spline) {
	return function(colors) {
		var n = colors.length, r = new Array(n), g = new Array(n), b = new Array(n), i = 0, color;
		for (; i < n; ++i) {
			color = rgb$1(colors[i]);
			r[i] = color.r || 0;
			g[i] = color.g || 0;
			b[i] = color.b || 0;
		}
		r = spline(r);
		g = spline(g);
		b = spline(b);
		color.opacity = 1;
		return function(t) {
			color.r = r(t);
			color.g = g(t);
			color.b = b(t);
			return color + "";
		};
	};
}
var rgbBasis = rgbSpline(basis$1);
function numberArray(a, b) {
	if (!b) b = [];
	var n = a ? Math.min(b.length, a.length) : 0, c = b.slice(), i;
	return function(t) {
		for (i = 0; i < n; ++i) c[i] = a[i] * (1 - t) + b[i] * t;
		return c;
	};
}
function isNumberArray(x) {
	return ArrayBuffer.isView(x) && !(x instanceof DataView);
}
function genericArray(a, b) {
	var nb = b ? b.length : 0, na = a ? Math.min(nb, a.length) : 0, x = new Array(na), c = new Array(nb), i = 0;
	for (; i < na; ++i) x[i] = value$1(a[i], b[i]);
	for (; i < nb; ++i) c[i] = b[i];
	return function(t) {
		for (i = 0; i < na; ++i) c[i] = x[i](t);
		return c;
	};
}
function date(a, b) {
	var d = /* @__PURE__ */ new Date();
	return a = +a, b = +b, function(t) {
		return d.setTime(a * (1 - t) + b * t), d;
	};
}
function number$2(a, b) {
	return a = +a, b = +b, function(t) {
		return a * (1 - t) + b * t;
	};
}
function object(a, b) {
	var i = {}, c = {}, k;
	if (a === null || typeof a !== "object") a = {};
	if (b === null || typeof b !== "object") b = {};
	for (k in b) if (k in a) i[k] = value$1(a[k], b[k]);
	else c[k] = b[k];
	return function(t) {
		for (k in i) c[k] = i[k](t);
		return c;
	};
}
var reA = /[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g;
var reB = new RegExp(reA.source, "g");
function zero(b) {
	return function() {
		return b;
	};
}
function one(b) {
	return function(t) {
		return b(t) + "";
	};
}
function string(a, b) {
	var bi = reA.lastIndex = reB.lastIndex = 0, am, bm, bs, i = -1, s = [], q = [];
	a = a + "", b = b + "";
	while ((am = reA.exec(a)) && (bm = reB.exec(b))) {
		if ((bs = bm.index) > bi) {
			bs = b.slice(bi, bs);
			if (s[i]) s[i] += bs;
			else s[++i] = bs;
		}
		if ((am = am[0]) === (bm = bm[0])) {
			if (s[i]) s[i] += bm;
			else s[++i] = bm;
		} else {
			s[++i] = null;
			q.push({
				i,
				x: number$2(am, bm)
			});
		}
		bi = reB.lastIndex;
	}
	if (bi < b.length) {
		bs = b.slice(bi);
		if (s[i]) s[i] += bs;
		else s[++i] = bs;
	}
	return s.length < 2 ? q[0] ? one(q[0].x) : zero(b) : (b = q.length, function(t) {
		for (var i = 0, o; i < b; ++i) s[(o = q[i]).i] = o.x(t);
		return s.join("");
	});
}
function value$1(a, b) {
	var t = typeof b, c;
	return b == null || t === "boolean" ? constant$1(b) : (t === "number" ? number$2 : t === "string" ? (c = color$1(b)) ? (b = c, rgb) : string : b instanceof color$1 ? rgb : b instanceof Date ? date : isNumberArray(b) ? numberArray : Array.isArray(b) ? genericArray : typeof b.valueOf !== "function" && typeof b.toString !== "function" || isNaN(b) ? object : number$2)(a, b);
}
function round(a, b) {
	return a = +a, b = +b, function(t) {
		return Math.round(a * (1 - t) + b * t);
	};
}
var epsilon2 = 1e-12;
function cosh(x) {
	return ((x = Math.exp(x)) + 1 / x) / 2;
}
function sinh(x) {
	return ((x = Math.exp(x)) - 1 / x) / 2;
}
function tanh(x) {
	return ((x = Math.exp(2 * x)) - 1) / (x + 1);
}
(function zoomRho(rho, rho2, rho4) {
	function zoom(p0, p1) {
		var ux0 = p0[0], uy0 = p0[1], w0 = p0[2], ux1 = p1[0], uy1 = p1[1], w1 = p1[2], dx = ux1 - ux0, dy = uy1 - uy0, d2 = dx * dx + dy * dy, i, S;
		if (d2 < epsilon2) {
			S = Math.log(w1 / w0) / rho;
			i = function(t) {
				return [
					ux0 + t * dx,
					uy0 + t * dy,
					w0 * Math.exp(rho * t * S)
				];
			};
		} else {
			var d1 = Math.sqrt(d2), b0 = (w1 * w1 - w0 * w0 + rho4 * d2) / (2 * w0 * rho2 * d1), b1 = (w1 * w1 - w0 * w0 - rho4 * d2) / (2 * w1 * rho2 * d1), r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
			S = (Math.log(Math.sqrt(b1 * b1 + 1) - b1) - r0) / rho;
			i = function(t) {
				var s = t * S, coshr0 = cosh(r0), u = w0 / (rho2 * d1) * (coshr0 * tanh(rho * s + r0) - sinh(r0));
				return [
					ux0 + u * dx,
					uy0 + u * dy,
					w0 * coshr0 / cosh(rho * s + r0)
				];
			};
		}
		i.duration = Math.abs(S) * 1e3 * rho / Math.SQRT2;
		return i;
	}
	zoom.rho = function(_) {
		var _1 = Math.max(.001, +_), _2 = _1 * _1;
		return zoomRho(_1, _2, _2 * _2);
	};
	return zoom;
})(Math.SQRT2, 2, 4);
function cubehelix$2(hue) {
	return (function cubehelixGamma(y) {
		y = +y;
		function cubehelix(start, end) {
			var h = hue((start = cubehelix$1(start)).h, (end = cubehelix$1(end)).h), s = nogamma(start.s, end.s), l = nogamma(start.l, end.l), opacity = nogamma(start.opacity, end.opacity);
			return function(t) {
				start.h = h(t);
				start.s = s(t);
				start.l = l(Math.pow(t, y));
				start.opacity = opacity(t);
				return start + "";
			};
		}
		cubehelix.gamma = cubehelixGamma;
		return cubehelix;
	})(1);
}
cubehelix$2(hue$1);
var cubehelixLong = cubehelix$2(nogamma);
// node_modules/.pnpm/d3-format@3.1.3/node_modules/d3-format/dist/d3-format.mjs
function formatDecimal(x) {
	return Math.abs(x = Math.round(x)) >= 1e21 ? x.toLocaleString("en").replace(/,/g, "") : x.toString(10);
}
function formatDecimalParts(x, p) {
	if (!isFinite(x) || x === 0) return null;
	var i = (x = p ? x.toExponential(p - 1) : x.toExponential()).indexOf("e"), coefficient = x.slice(0, i);
	return [coefficient.length > 1 ? coefficient[0] + coefficient.slice(2) : coefficient, +x.slice(i + 1)];
}
function exponent(x) {
	return x = formatDecimalParts(Math.abs(x)), x ? x[1] : NaN;
}
function formatGroup(grouping, thousands) {
	return function(value, width) {
		var i = value.length, t = [], j = 0, g = grouping[0], length = 0;
		while (i > 0 && g > 0) {
			if (length + g + 1 > width) g = Math.max(1, width - length);
			t.push(value.substring(i -= g, i + g));
			if ((length += g + 1) > width) break;
			g = grouping[j = (j + 1) % grouping.length];
		}
		return t.reverse().join(thousands);
	};
}
function formatNumerals(numerals) {
	return function(value) {
		return value.replace(/[0-9]/g, function(i) {
			return numerals[+i];
		});
	};
}
var re = /^(?:(.)?([<>=^]))?([+\-( ])?([$#])?(0)?(\d+)?(,)?(\.\d+)?(~)?([a-z%])?$/i;
function formatSpecifier(specifier) {
	if (!(match = re.exec(specifier))) throw new Error("invalid format: " + specifier);
	var match;
	return new FormatSpecifier({
		fill: match[1],
		align: match[2],
		sign: match[3],
		symbol: match[4],
		zero: match[5],
		width: match[6],
		comma: match[7],
		precision: match[8] && match[8].slice(1),
		trim: match[9],
		type: match[10]
	});
}
formatSpecifier.prototype = FormatSpecifier.prototype;
function FormatSpecifier(specifier) {
	this.fill = specifier.fill === void 0 ? " " : specifier.fill + "";
	this.align = specifier.align === void 0 ? ">" : specifier.align + "";
	this.sign = specifier.sign === void 0 ? "-" : specifier.sign + "";
	this.symbol = specifier.symbol === void 0 ? "" : specifier.symbol + "";
	this.zero = !!specifier.zero;
	this.width = specifier.width === void 0 ? void 0 : +specifier.width;
	this.comma = !!specifier.comma;
	this.precision = specifier.precision === void 0 ? void 0 : +specifier.precision;
	this.trim = !!specifier.trim;
	this.type = specifier.type === void 0 ? "" : specifier.type + "";
}
FormatSpecifier.prototype.toString = function() {
	return this.fill + this.align + this.sign + this.symbol + (this.zero ? "0" : "") + (this.width === void 0 ? "" : Math.max(1, this.width | 0)) + (this.comma ? "," : "") + (this.precision === void 0 ? "" : "." + Math.max(0, this.precision | 0)) + (this.trim ? "~" : "") + this.type;
};
function formatTrim(s) {
	out: for (var n = s.length, i = 1, i0 = -1, i1; i < n; ++i) switch (s[i]) {
		case ".":
			i0 = i1 = i;
			break;
		case "0":
			if (i0 === 0) i0 = i;
			i1 = i;
			break;
		default:
			if (!+s[i]) break out;
			if (i0 > 0) i0 = 0;
	}
	return i0 > 0 ? s.slice(0, i0) + s.slice(i1 + 1) : s;
}
var prefixExponent;
function formatPrefixAuto(x, p) {
	var d = formatDecimalParts(x, p);
	if (!d) return prefixExponent = void 0, x.toPrecision(p);
	var coefficient = d[0], exponent = d[1], i = exponent - (prefixExponent = Math.max(-8, Math.min(8, Math.floor(exponent / 3))) * 3) + 1, n = coefficient.length;
	return i === n ? coefficient : i > n ? coefficient + new Array(i - n + 1).join("0") : i > 0 ? coefficient.slice(0, i) + "." + coefficient.slice(i) : "0." + new Array(1 - i).join("0") + formatDecimalParts(x, Math.max(0, p + i - 1))[0];
}
function formatRounded(x, p) {
	var d = formatDecimalParts(x, p);
	if (!d) return x + "";
	var coefficient = d[0], exponent = d[1];
	return exponent < 0 ? "0." + new Array(-exponent).join("0") + coefficient : coefficient.length > exponent + 1 ? coefficient.slice(0, exponent + 1) + "." + coefficient.slice(exponent + 1) : coefficient + new Array(exponent - coefficient.length + 2).join("0");
}
var formatTypes = {
	"%": (x, p) => (x * 100).toFixed(p),
	"b": (x) => Math.round(x).toString(2),
	"c": (x) => x + "",
	"d": formatDecimal,
	"e": (x, p) => x.toExponential(p),
	"f": (x, p) => x.toFixed(p),
	"g": (x, p) => x.toPrecision(p),
	"o": (x) => Math.round(x).toString(8),
	"p": (x, p) => formatRounded(x * 100, p),
	"r": formatRounded,
	"s": formatPrefixAuto,
	"X": (x) => Math.round(x).toString(16).toUpperCase(),
	"x": (x) => Math.round(x).toString(16)
};
function identity$2(x) {
	return x;
}
var map = Array.prototype.map;
var prefixes = [
	"y",
	"z",
	"a",
	"f",
	"p",
	"n",
	"µ",
	"m",
	"",
	"k",
	"M",
	"G",
	"T",
	"P",
	"E",
	"Z",
	"Y"
];
function formatLocale(locale) {
	var group = locale.grouping === void 0 || locale.thousands === void 0 ? identity$2 : formatGroup(map.call(locale.grouping, Number), locale.thousands + ""), currencyPrefix = locale.currency === void 0 ? "" : locale.currency[0] + "", currencySuffix = locale.currency === void 0 ? "" : locale.currency[1] + "", decimal = locale.decimal === void 0 ? "." : locale.decimal + "", numerals = locale.numerals === void 0 ? identity$2 : formatNumerals(map.call(locale.numerals, String)), percent = locale.percent === void 0 ? "%" : locale.percent + "", minus = locale.minus === void 0 ? "−" : locale.minus + "", nan = locale.nan === void 0 ? "NaN" : locale.nan + "";
	function newFormat(specifier, options) {
		specifier = formatSpecifier(specifier);
		var fill = specifier.fill, align = specifier.align, sign = specifier.sign, symbol = specifier.symbol, zero = specifier.zero, width = specifier.width, comma = specifier.comma, precision = specifier.precision, trim = specifier.trim, type = specifier.type;
		if (type === "n") comma = true, type = "g";
		else if (!formatTypes[type]) precision === void 0 && (precision = 12), trim = true, type = "g";
		if (zero || fill === "0" && align === "=") zero = true, fill = "0", align = "=";
		var prefix = (options && options.prefix !== void 0 ? options.prefix : "") + (symbol === "$" ? currencyPrefix : symbol === "#" && /[boxX]/.test(type) ? "0" + type.toLowerCase() : ""), suffix = (symbol === "$" ? currencySuffix : /[%p]/.test(type) ? percent : "") + (options && options.suffix !== void 0 ? options.suffix : "");
		var formatType = formatTypes[type], maybeSuffix = /[defgprs%]/.test(type);
		precision = precision === void 0 ? 6 : /[gprs]/.test(type) ? Math.max(1, Math.min(21, precision)) : Math.max(0, Math.min(20, precision));
		function format(value) {
			var valuePrefix = prefix, valueSuffix = suffix, i, n, c;
			if (type === "c") {
				valueSuffix = formatType(value) + valueSuffix;
				value = "";
			} else {
				value = +value;
				var valueNegative = value < 0 || 1 / value < 0;
				value = isNaN(value) ? nan : formatType(Math.abs(value), precision);
				if (trim) value = formatTrim(value);
				if (valueNegative && +value === 0 && sign !== "+") valueNegative = false;
				valuePrefix = (valueNegative ? sign === "(" ? sign : minus : sign === "-" || sign === "(" ? "" : sign) + valuePrefix;
				valueSuffix = (type === "s" && !isNaN(value) && prefixExponent !== void 0 ? prefixes[8 + prefixExponent / 3] : "") + valueSuffix + (valueNegative && sign === "(" ? ")" : "");
				if (maybeSuffix) {
					i = -1, n = value.length;
					while (++i < n) if (c = value.charCodeAt(i), 48 > c || c > 57) {
						valueSuffix = (c === 46 ? decimal + value.slice(i + 1) : value.slice(i)) + valueSuffix;
						value = value.slice(0, i);
						break;
					}
				}
			}
			if (comma && !zero) value = group(value, Infinity);
			var length = valuePrefix.length + value.length + valueSuffix.length, padding = length < width ? new Array(width - length + 1).join(fill) : "";
			if (comma && zero) value = group(padding + value, padding.length ? width - valueSuffix.length : Infinity), padding = "";
			switch (align) {
				case "<":
					value = valuePrefix + value + valueSuffix + padding;
					break;
				case "=":
					value = valuePrefix + padding + value + valueSuffix;
					break;
				case "^":
					value = padding.slice(0, length = padding.length >> 1) + valuePrefix + value + valueSuffix + padding.slice(length);
					break;
				default: value = padding + valuePrefix + value + valueSuffix;
			}
			return numerals(value);
		}
		format.toString = function() {
			return specifier + "";
		};
		return format;
	}
	function formatPrefix(specifier, value) {
		var e = Math.max(-8, Math.min(8, Math.floor(exponent(value) / 3))) * 3, k = Math.pow(10, -e), f = newFormat((specifier = formatSpecifier(specifier), specifier.type = "f", specifier), { suffix: prefixes[8 + e / 3] });
		return function(value) {
			return f(k * value);
		};
	}
	return {
		format: newFormat,
		formatPrefix
	};
}
var locale;
var format;
var formatPrefix;
defaultLocale({
	thousands: ",",
	grouping: [3],
	currency: ["$", ""]
});
function defaultLocale(definition) {
	locale = formatLocale(definition);
	format = locale.format;
	formatPrefix = locale.formatPrefix;
	return locale;
}
function precisionFixed(step) {
	return Math.max(0, -exponent(Math.abs(step)));
}
function precisionPrefix(step, value) {
	return Math.max(0, Math.max(-8, Math.min(8, Math.floor(exponent(value) / 3))) * 3 - exponent(Math.abs(step)));
}
function precisionRound(step, max) {
	step = Math.abs(step), max = Math.abs(max) - step;
	return Math.max(0, exponent(max) - exponent(step)) + 1;
}
// node_modules/.pnpm/d3-scale@4.0.3/node_modules/d3-scale/dist/d3-scale.mjs
function initRange(domain, range) {
	switch (arguments.length) {
		case 0: break;
		case 1:
			this.range(domain);
			break;
		default: this.range(range).domain(domain);
	}
	return this;
}
function initInterpolator(domain, interpolator) {
	switch (arguments.length) {
		case 0: break;
		case 1:
			if (typeof domain === "function") this.interpolator(domain);
			else this.range(domain);
			break;
		default:
			this.domain(domain);
			if (typeof interpolator === "function") this.interpolator(interpolator);
			else this.range(interpolator);
	}
	return this;
}
var implicit = Symbol("implicit");
function ordinal() {
	var index = new InternMap(), domain = [], range = [], unknown = implicit;
	function scale(d) {
		let i = index.get(d);
		if (i === void 0) {
			if (unknown !== implicit) return unknown;
			index.set(d, i = domain.push(d) - 1);
		}
		return range[i % range.length];
	}
	scale.domain = function(_) {
		if (!arguments.length) return domain.slice();
		domain = [], index = new InternMap();
		for (const value of _) {
			if (index.has(value)) continue;
			index.set(value, domain.push(value) - 1);
		}
		return scale;
	};
	scale.range = function(_) {
		return arguments.length ? (range = Array.from(_), scale) : range.slice();
	};
	scale.unknown = function(_) {
		return arguments.length ? (unknown = _, scale) : unknown;
	};
	scale.copy = function() {
		return ordinal(domain, range).unknown(unknown);
	};
	initRange.apply(scale, arguments);
	return scale;
}
function band() {
	var scale = ordinal().unknown(void 0), domain = scale.domain, ordinalRange = scale.range, r0 = 0, r1 = 1, step, bandwidth, round = false, paddingInner = 0, paddingOuter = 0, align = .5;
	delete scale.unknown;
	function rescale() {
		var n = domain().length, reverse = r1 < r0, start = reverse ? r1 : r0, stop = reverse ? r0 : r1;
		step = (stop - start) / Math.max(1, n - paddingInner + paddingOuter * 2);
		if (round) step = Math.floor(step);
		start += (stop - start - step * (n - paddingInner)) * align;
		bandwidth = step * (1 - paddingInner);
		if (round) start = Math.round(start), bandwidth = Math.round(bandwidth);
		var values = range(n).map(function(i) {
			return start + step * i;
		});
		return ordinalRange(reverse ? values.reverse() : values);
	}
	scale.domain = function(_) {
		return arguments.length ? (domain(_), rescale()) : domain();
	};
	scale.range = function(_) {
		return arguments.length ? ([r0, r1] = _, r0 = +r0, r1 = +r1, rescale()) : [r0, r1];
	};
	scale.rangeRound = function(_) {
		return [r0, r1] = _, r0 = +r0, r1 = +r1, round = true, rescale();
	};
	scale.bandwidth = function() {
		return bandwidth;
	};
	scale.step = function() {
		return step;
	};
	scale.round = function(_) {
		return arguments.length ? (round = !!_, rescale()) : round;
	};
	scale.padding = function(_) {
		return arguments.length ? (paddingInner = Math.min(1, paddingOuter = +_), rescale()) : paddingInner;
	};
	scale.paddingInner = function(_) {
		return arguments.length ? (paddingInner = Math.min(1, _), rescale()) : paddingInner;
	};
	scale.paddingOuter = function(_) {
		return arguments.length ? (paddingOuter = +_, rescale()) : paddingOuter;
	};
	scale.align = function(_) {
		return arguments.length ? (align = Math.max(0, Math.min(1, _)), rescale()) : align;
	};
	scale.copy = function() {
		return band(domain(), [r0, r1]).round(round).paddingInner(paddingInner).paddingOuter(paddingOuter).align(align);
	};
	return initRange.apply(rescale(), arguments);
}
function pointish(scale) {
	var copy = scale.copy;
	scale.padding = scale.paddingOuter;
	delete scale.paddingInner;
	delete scale.paddingOuter;
	scale.copy = function() {
		return pointish(copy());
	};
	return scale;
}
function point$4() {
	return pointish(band.apply(null, arguments).paddingInner(1));
}
function constants(x) {
	return function() {
		return x;
	};
}
function number$1(x) {
	return +x;
}
var unit = [0, 1];
function identity$1(x) {
	return x;
}
function normalize(a, b) {
	return (b -= a = +a) ? function(x) {
		return (x - a) / b;
	} : constants(isNaN(b) ? NaN : .5);
}
function clamper(a, b) {
	var t;
	if (a > b) t = a, a = b, b = t;
	return function(x) {
		return Math.max(a, Math.min(b, x));
	};
}
function bimap(domain, range, interpolate) {
	var d0 = domain[0], d1 = domain[1], r0 = range[0], r1 = range[1];
	if (d1 < d0) d0 = normalize(d1, d0), r0 = interpolate(r1, r0);
	else d0 = normalize(d0, d1), r0 = interpolate(r0, r1);
	return function(x) {
		return r0(d0(x));
	};
}
function polymap(domain, range, interpolate) {
	var j = Math.min(domain.length, range.length) - 1, d = new Array(j), r = new Array(j), i = -1;
	if (domain[j] < domain[0]) {
		domain = domain.slice().reverse();
		range = range.slice().reverse();
	}
	while (++i < j) {
		d[i] = normalize(domain[i], domain[i + 1]);
		r[i] = interpolate(range[i], range[i + 1]);
	}
	return function(x) {
		var i = bisectRight(domain, x, 1, j) - 1;
		return r[i](d[i](x));
	};
}
function copy$1(source, target) {
	return target.domain(source.domain()).range(source.range()).interpolate(source.interpolate()).clamp(source.clamp()).unknown(source.unknown());
}
function transformer$2() {
	var domain = unit, range = unit, interpolate$1 = value$1, transform, untransform, unknown, clamp = identity$1, piecewise, output, input;
	function rescale() {
		var n = Math.min(domain.length, range.length);
		if (clamp !== identity$1) clamp = clamper(domain[0], domain[n - 1]);
		piecewise = n > 2 ? polymap : bimap;
		output = input = null;
		return scale;
	}
	function scale(x) {
		return x == null || isNaN(x = +x) ? unknown : (output || (output = piecewise(domain.map(transform), range, interpolate$1)))(transform(clamp(x)));
	}
	scale.invert = function(y) {
		return clamp(untransform((input || (input = piecewise(range, domain.map(transform), number$2)))(y)));
	};
	scale.domain = function(_) {
		return arguments.length ? (domain = Array.from(_, number$1), rescale()) : domain.slice();
	};
	scale.range = function(_) {
		return arguments.length ? (range = Array.from(_), rescale()) : range.slice();
	};
	scale.rangeRound = function(_) {
		return range = Array.from(_), interpolate$1 = round, rescale();
	};
	scale.clamp = function(_) {
		return arguments.length ? (clamp = _ ? true : identity$1, rescale()) : clamp !== identity$1;
	};
	scale.interpolate = function(_) {
		return arguments.length ? (interpolate$1 = _, rescale()) : interpolate$1;
	};
	scale.unknown = function(_) {
		return arguments.length ? (unknown = _, scale) : unknown;
	};
	return function(t, u) {
		transform = t, untransform = u;
		return rescale();
	};
}
function continuous() {
	return transformer$2()(identity$1, identity$1);
}
function tickFormat(start, stop, count, specifier) {
	var step = tickStep(start, stop, count), precision;
	specifier = formatSpecifier(specifier == null ? ",f" : specifier);
	switch (specifier.type) {
		case "s":
			var value = Math.max(Math.abs(start), Math.abs(stop));
			if (specifier.precision == null && !isNaN(precision = precisionPrefix(step, value))) specifier.precision = precision;
			return formatPrefix(specifier, value);
		case "":
		case "e":
		case "g":
		case "p":
		case "r":
			if (specifier.precision == null && !isNaN(precision = precisionRound(step, Math.max(Math.abs(start), Math.abs(stop))))) specifier.precision = precision - (specifier.type === "e");
			break;
		case "f":
		case "%": if (specifier.precision == null && !isNaN(precision = precisionFixed(step))) specifier.precision = precision - (specifier.type === "%") * 2;
	}
	return format(specifier);
}
function linearish(scale) {
	var domain = scale.domain;
	scale.ticks = function(count) {
		var d = domain();
		return ticks(d[0], d[d.length - 1], count == null ? 10 : count);
	};
	scale.tickFormat = function(count, specifier) {
		var d = domain();
		return tickFormat(d[0], d[d.length - 1], count == null ? 10 : count, specifier);
	};
	scale.nice = function(count) {
		if (count == null) count = 10;
		var d = domain();
		var i0 = 0;
		var i1 = d.length - 1;
		var start = d[i0];
		var stop = d[i1];
		var prestep;
		var step;
		var maxIter = 10;
		if (stop < start) {
			step = start, start = stop, stop = step;
			step = i0, i0 = i1, i1 = step;
		}
		while (maxIter-- > 0) {
			step = tickIncrement(start, stop, count);
			if (step === prestep) {
				d[i0] = start;
				d[i1] = stop;
				return domain(d);
			} else if (step > 0) {
				start = Math.floor(start / step) * step;
				stop = Math.ceil(stop / step) * step;
			} else if (step < 0) {
				start = Math.ceil(start * step) / step;
				stop = Math.floor(stop * step) / step;
			} else break;
			prestep = step;
		}
		return scale;
	};
	return scale;
}
function linear() {
	var scale = continuous();
	scale.copy = function() {
		return copy$1(scale, linear());
	};
	initRange.apply(scale, arguments);
	return linearish(scale);
}
function transformPow(exponent) {
	return function(x) {
		return x < 0 ? -Math.pow(-x, exponent) : Math.pow(x, exponent);
	};
}
function transformSqrt(x) {
	return x < 0 ? -Math.sqrt(-x) : Math.sqrt(x);
}
function transformSquare(x) {
	return x < 0 ? -x * x : x * x;
}
function powish(transform) {
	var scale = transform(identity$1, identity$1), exponent = 1;
	function rescale() {
		return exponent === 1 ? transform(identity$1, identity$1) : exponent === .5 ? transform(transformSqrt, transformSquare) : transform(transformPow(exponent), transformPow(1 / exponent));
	}
	scale.exponent = function(_) {
		return arguments.length ? (exponent = +_, rescale()) : exponent;
	};
	return linearish(scale);
}
function pow() {
	var scale = powish(transformer$2());
	scale.copy = function() {
		return copy$1(scale, pow()).exponent(scale.exponent());
	};
	initRange.apply(scale, arguments);
	return scale;
}
function sqrt$1() {
	return pow.apply(null, arguments).exponent(.5);
}
function transformer$1() {
	var x0 = 0, x1 = 1, t0, t1, k10, transform, interpolator = identity$1, clamp = false, unknown;
	function scale(x) {
		return x == null || isNaN(x = +x) ? unknown : interpolator(k10 === 0 ? .5 : (x = (transform(x) - t0) * k10, clamp ? Math.max(0, Math.min(1, x)) : x));
	}
	scale.domain = function(_) {
		return arguments.length ? ([x0, x1] = _, t0 = transform(x0 = +x0), t1 = transform(x1 = +x1), k10 = t0 === t1 ? 0 : 1 / (t1 - t0), scale) : [x0, x1];
	};
	scale.clamp = function(_) {
		return arguments.length ? (clamp = !!_, scale) : clamp;
	};
	scale.interpolator = function(_) {
		return arguments.length ? (interpolator = _, scale) : interpolator;
	};
	function range(interpolate) {
		return function(_) {
			var r0, r1;
			return arguments.length ? ([r0, r1] = _, interpolator = interpolate(r0, r1), scale) : [interpolator(0), interpolator(1)];
		};
	}
	scale.range = range(value$1);
	scale.rangeRound = range(round);
	scale.unknown = function(_) {
		return arguments.length ? (unknown = _, scale) : unknown;
	};
	return function(t) {
		transform = t, t0 = t(x0), t1 = t(x1), k10 = t0 === t1 ? 0 : 1 / (t1 - t0);
		return scale;
	};
}
function copy(source, target) {
	return target.domain(source.domain()).interpolator(source.interpolator()).clamp(source.clamp()).unknown(source.unknown());
}
function sequential() {
	var scale = linearish(transformer$1()(identity$1));
	scale.copy = function() {
		return copy(scale, sequential());
	};
	return initInterpolator.apply(scale, arguments);
}
// node_modules/.pnpm/d3-path@3.1.1/node_modules/d3-path/dist/d3-path.mjs
var pi$1 = Math.PI;
var tau$1 = 2 * pi$1;
var epsilon$1 = 1e-6;
var tauEpsilon = tau$1 - epsilon$1;
function append(strings) {
	this._ += strings[0];
	for (let i = 1, n = strings.length; i < n; ++i) this._ += arguments[i] + strings[i];
}
function appendRound(digits) {
	let d = Math.floor(digits);
	if (!(d >= 0)) throw new Error(`invalid digits: ${digits}`);
	if (d > 15) return append;
	const k = 10 ** d;
	return function(strings) {
		this._ += strings[0];
		for (let i = 1, n = strings.length; i < n; ++i) this._ += Math.round(arguments[i] * k) / k + strings[i];
	};
}
function equal(x0, y0, x1, y1) {
	return x0 === x1 && y0 === y1;
}
function equalRound(digits) {
	const d = Math.floor(digits);
	if (!(d <= 15)) return equal;
	const k = 10 ** d;
	const r = function(value) {
		return Math.round(value * k);
	};
	return function(x0, y0, x1, y1) {
		return r(x0) === r(x1) && r(y0) === r(y1);
	};
}
var Path = class {
	constructor(digits) {
		this._x0 = this._y0 = this._x1 = this._y1 = null;
		this._ = "";
		this._append = digits == null ? append : appendRound(digits);
		this._equal = digits == null ? equal : equalRound(digits);
	}
	moveTo(x, y) {
		this._append`M${this._x0 = this._x1 = +x},${this._y0 = this._y1 = +y}`;
	}
	closePath() {
		if (this._x1 !== null) {
			this._x1 = this._x0, this._y1 = this._y0;
			this._append`Z`;
		}
	}
	lineTo(x, y) {
		this._append`L${this._x1 = +x},${this._y1 = +y}`;
	}
	quadraticCurveTo(x1, y1, x, y) {
		this._append`Q${+x1},${+y1},${this._x1 = +x},${this._y1 = +y}`;
	}
	bezierCurveTo(x1, y1, x2, y2, x, y) {
		this._append`C${+x1},${+y1},${+x2},${+y2},${this._x1 = +x},${this._y1 = +y}`;
	}
	arcTo(x1, y1, x2, y2, r) {
		x1 = +x1, y1 = +y1, x2 = +x2, y2 = +y2, r = +r;
		if (r < 0) throw new Error(`negative radius: ${r}`);
		let x0 = this._x1, y0 = this._y1, x21 = x2 - x1, y21 = y2 - y1, x01 = x0 - x1, y01 = y0 - y1, l01_2 = x01 * x01 + y01 * y01;
		if (this._x1 === null) this._append`M${this._x1 = x1},${this._y1 = y1}`;
		else if (!(l01_2 > epsilon$1));
		else if (!(Math.abs(y01 * x21 - y21 * x01) > epsilon$1) || !r) this._append`L${this._x1 = x1},${this._y1 = y1}`;
		else {
			let x20 = x2 - x0, y20 = y2 - y0, l21_2 = x21 * x21 + y21 * y21, l20_2 = x20 * x20 + y20 * y20, l21 = Math.sqrt(l21_2), l01 = Math.sqrt(l01_2), l = r * Math.tan((pi$1 - Math.acos((l21_2 + l01_2 - l20_2) / (2 * l21 * l01))) / 2), t01 = l / l01, t21 = l / l21;
			if (Math.abs(t01 - 1) > epsilon$1) this._append`L${x1 + t01 * x01},${y1 + t01 * y01}`;
			this._append`A${r},${r},0,0,${+(y01 * x20 > x01 * y20)},${this._x1 = x1 + t21 * x21},${this._y1 = y1 + t21 * y21}`;
		}
	}
	arc(x, y, r, a0, a1, ccw) {
		x = +x, y = +y, r = +r, ccw = !!ccw;
		if (r < 0) throw new Error(`negative radius: ${r}`);
		let dx = r * Math.cos(a0), dy = r * Math.sin(a0), x0 = x + dx, y0 = y + dy, cw = 1 ^ ccw, da = ccw ? a0 - a1 : a1 - a0;
		if (this._x1 === null) this._append`M${x0},${y0}`;
		else if (Math.abs(this._x1 - x0) > epsilon$1 || Math.abs(this._y1 - y0) > epsilon$1) this._append`L${x0},${y0}`;
		if (!r) return;
		if (da < 0) da = da % tau$1 + tau$1;
		if (da > tauEpsilon) this._append`A${r},${r},0,1,${cw},${x - dx},${y - dy}A${r},${r},0,1,${cw},${this._x1 = x0},${this._y1 = y0}`;
		else if (da > epsilon$1) {
			const x1 = x + r * Math.cos(a1);
			const y1 = y + r * Math.sin(a1);
			if (da >= pi$1 && this._equal(x0, y0, x1, y1)) {
				da /= 2;
				let a00 = a0 + da;
				this._append`A${r},${r},0,${+(da >= pi$1)},${cw},${x + r * Math.cos(a00)},${y + r * Math.sin(a00)}`;
			}
			this._append`A${r},${r},0,${+(da >= pi$1)},${cw},${this._x1 = x1},${this._y1 = y1}`;
		}
	}
	rect(x, y, w, h) {
		this._append`M${this._x0 = this._x1 = +x},${this._y0 = this._y1 = +y}h${w = +w}v${+h}h${-w}Z`;
	}
	toString() {
		return this._;
	}
};
function path$1() {
	return new Path();
}
path$1.prototype = Path.prototype;
// node_modules/.pnpm/d3-shape@3.2.1/node_modules/d3-shape/dist/d3-shape.mjs
function constant(x) {
	return function constant() {
		return x;
	};
}
var abs = Math.abs;
var atan2 = Math.atan2;
var cos = Math.cos;
var max = Math.max;
var min = Math.min;
var sin = Math.sin;
var sqrt = Math.sqrt;
var epsilon = 1e-12;
var pi = Math.PI;
var halfPi = pi / 2;
var tau = 2 * pi;
function acos(x) {
	return x > 1 ? 0 : x < -1 ? pi : Math.acos(x);
}
function asin(x) {
	return x >= 1 ? halfPi : x <= -1 ? -halfPi : Math.asin(x);
}
function withPath(shape) {
	let digits = 3;
	shape.digits = function(_) {
		if (!arguments.length) return digits;
		if (_ == null) digits = null;
		else {
			const d = Math.floor(_);
			if (!(d >= 0)) throw new RangeError(`invalid digits: ${_}`);
			digits = d;
		}
		return shape;
	};
	return () => new Path(digits);
}
function arcInnerRadius(d) {
	return d.innerRadius;
}
function arcOuterRadius(d) {
	return d.outerRadius;
}
function arcStartAngle(d) {
	return d.startAngle;
}
function arcEndAngle(d) {
	return d.endAngle;
}
function arcPadAngle(d) {
	return d && d.padAngle;
}
function intersect(x0, y0, x1, y1, x2, y2, x3, y3) {
	var x10 = x1 - x0, y10 = y1 - y0, x32 = x3 - x2, y32 = y3 - y2, t = y32 * x10 - x32 * y10;
	if (t * t < epsilon) return;
	t = (x32 * (y0 - y2) - y32 * (x0 - x2)) / t;
	return [x0 + t * x10, y0 + t * y10];
}
function cornerTangents(x0, y0, x1, y1, r1, rc, cw) {
	var x01 = x0 - x1, y01 = y0 - y1, lo = (cw ? rc : -rc) / sqrt(x01 * x01 + y01 * y01), ox = lo * y01, oy = -lo * x01, x11 = x0 + ox, y11 = y0 + oy, x10 = x1 + ox, y10 = y1 + oy, x00 = (x11 + x10) / 2, y00 = (y11 + y10) / 2, dx = x10 - x11, dy = y10 - y11, d2 = dx * dx + dy * dy, r = r1 - rc, D = x11 * y10 - x10 * y11, d = (dy < 0 ? -1 : 1) * sqrt(max(0, r * r * d2 - D * D)), cx0 = (D * dy - dx * d) / d2, cy0 = (-D * dx - dy * d) / d2, cx1 = (D * dy + dx * d) / d2, cy1 = (-D * dx + dy * d) / d2, dx0 = cx0 - x00, dy0 = cy0 - y00, dx1 = cx1 - x00, dy1 = cy1 - y00;
	if (dx0 * dx0 + dy0 * dy0 > dx1 * dx1 + dy1 * dy1) cx0 = cx1, cy0 = cy1;
	return {
		cx: cx0,
		cy: cy0,
		x01: -ox,
		y01: -oy,
		x11: cx0 * (r1 / r - 1),
		y11: cy0 * (r1 / r - 1)
	};
}
function arc() {
	var innerRadius = arcInnerRadius, outerRadius = arcOuterRadius, cornerRadius = constant(0), padRadius = null, startAngle = arcStartAngle, endAngle = arcEndAngle, padAngle = arcPadAngle, context = null, path = withPath(arc);
	function arc() {
		var buffer, r, r0 = +innerRadius.apply(this, arguments), r1 = +outerRadius.apply(this, arguments), a0 = startAngle.apply(this, arguments) - halfPi, a1 = endAngle.apply(this, arguments) - halfPi, da = abs(a1 - a0), cw = a1 > a0;
		if (!context) context = buffer = path();
		if (r1 < r0) r = r1, r1 = r0, r0 = r;
		if (!(r1 > epsilon)) context.moveTo(0, 0);
		else if (da > tau - epsilon) {
			context.moveTo(r1 * cos(a0), r1 * sin(a0));
			context.arc(0, 0, r1, a0, a1, !cw);
			if (r0 > epsilon) {
				context.moveTo(r0 * cos(a1), r0 * sin(a1));
				context.arc(0, 0, r0, a1, a0, cw);
			}
		} else {
			var a01 = a0, a11 = a1, a00 = a0, a10 = a1, da0 = da, da1 = da, ap = padAngle.apply(this, arguments) / 2, rp = ap > epsilon && (padRadius ? +padRadius.apply(this, arguments) : sqrt(r0 * r0 + r1 * r1)), rc = min(abs(r1 - r0) / 2, +cornerRadius.apply(this, arguments)), rc0 = rc, rc1 = rc, t0, t1;
			if (rp > epsilon) {
				var p0 = asin(rp / r0 * sin(ap)), p1 = asin(rp / r1 * sin(ap));
				if ((da0 -= p0 * 2) > epsilon) p0 *= cw ? 1 : -1, a00 += p0, a10 -= p0;
				else da0 = 0, a00 = a10 = (a0 + a1) / 2;
				if ((da1 -= p1 * 2) > epsilon) p1 *= cw ? 1 : -1, a01 += p1, a11 -= p1;
				else da1 = 0, a01 = a11 = (a0 + a1) / 2;
			}
			var x01 = r1 * cos(a01), y01 = r1 * sin(a01), x10 = r0 * cos(a10), y10 = r0 * sin(a10);
			if (rc > epsilon) {
				var x11 = r1 * cos(a11), y11 = r1 * sin(a11), x00 = r0 * cos(a00), y00 = r0 * sin(a00), oc;
				if (da < pi) {
					if (oc = intersect(x01, y01, x00, y00, x11, y11, x10, y10)) {
						var ax = x01 - oc[0], ay = y01 - oc[1], bx = x11 - oc[0], by = y11 - oc[1], kc = 1 / sin(acos((ax * bx + ay * by) / (sqrt(ax * ax + ay * ay) * sqrt(bx * bx + by * by))) / 2), lc = sqrt(oc[0] * oc[0] + oc[1] * oc[1]);
						rc0 = min(rc, (r0 - lc) / (kc - 1));
						rc1 = min(rc, (r1 - lc) / (kc + 1));
					} else rc0 = rc1 = 0;
				}
			}
			if (!(da1 > epsilon)) context.moveTo(x01, y01);
			else if (rc1 > epsilon) {
				t0 = cornerTangents(x00, y00, x01, y01, r1, rc1, cw);
				t1 = cornerTangents(x11, y11, x10, y10, r1, rc1, cw);
				context.moveTo(t0.cx + t0.x01, t0.cy + t0.y01);
				if (rc1 < rc) context.arc(t0.cx, t0.cy, rc1, atan2(t0.y01, t0.x01), atan2(t1.y01, t1.x01), !cw);
				else {
					context.arc(t0.cx, t0.cy, rc1, atan2(t0.y01, t0.x01), atan2(t0.y11, t0.x11), !cw);
					context.arc(0, 0, r1, atan2(t0.cy + t0.y11, t0.cx + t0.x11), atan2(t1.cy + t1.y11, t1.cx + t1.x11), !cw);
					context.arc(t1.cx, t1.cy, rc1, atan2(t1.y11, t1.x11), atan2(t1.y01, t1.x01), !cw);
				}
			} else context.moveTo(x01, y01), context.arc(0, 0, r1, a01, a11, !cw);
			if (!(r0 > epsilon) || !(da0 > epsilon)) context.lineTo(x10, y10);
			else if (rc0 > epsilon) {
				t0 = cornerTangents(x10, y10, x11, y11, r0, -rc0, cw);
				t1 = cornerTangents(x01, y01, x00, y00, r0, -rc0, cw);
				context.lineTo(t0.cx + t0.x01, t0.cy + t0.y01);
				if (rc0 < rc) context.arc(t0.cx, t0.cy, rc0, atan2(t0.y01, t0.x01), atan2(t1.y01, t1.x01), !cw);
				else {
					context.arc(t0.cx, t0.cy, rc0, atan2(t0.y01, t0.x01), atan2(t0.y11, t0.x11), !cw);
					context.arc(0, 0, r0, atan2(t0.cy + t0.y11, t0.cx + t0.x11), atan2(t1.cy + t1.y11, t1.cx + t1.x11), cw);
					context.arc(t1.cx, t1.cy, rc0, atan2(t1.y11, t1.x11), atan2(t1.y01, t1.x01), !cw);
				}
			} else context.arc(0, 0, r0, a10, a00, cw);
		}
		context.closePath();
		if (buffer) return context = null, buffer + "" || null;
	}
	arc.centroid = function() {
		var r = (+innerRadius.apply(this, arguments) + +outerRadius.apply(this, arguments)) / 2, a = (+startAngle.apply(this, arguments) + +endAngle.apply(this, arguments)) / 2 - pi / 2;
		return [cos(a) * r, sin(a) * r];
	};
	arc.innerRadius = function(_) {
		return arguments.length ? (innerRadius = typeof _ === "function" ? _ : constant(+_), arc) : innerRadius;
	};
	arc.outerRadius = function(_) {
		return arguments.length ? (outerRadius = typeof _ === "function" ? _ : constant(+_), arc) : outerRadius;
	};
	arc.cornerRadius = function(_) {
		return arguments.length ? (cornerRadius = typeof _ === "function" ? _ : constant(+_), arc) : cornerRadius;
	};
	arc.padRadius = function(_) {
		return arguments.length ? (padRadius = _ == null ? null : typeof _ === "function" ? _ : constant(+_), arc) : padRadius;
	};
	arc.startAngle = function(_) {
		return arguments.length ? (startAngle = typeof _ === "function" ? _ : constant(+_), arc) : startAngle;
	};
	arc.endAngle = function(_) {
		return arguments.length ? (endAngle = typeof _ === "function" ? _ : constant(+_), arc) : endAngle;
	};
	arc.padAngle = function(_) {
		return arguments.length ? (padAngle = typeof _ === "function" ? _ : constant(+_), arc) : padAngle;
	};
	arc.context = function(_) {
		return arguments.length ? (context = _ == null ? null : _, arc) : context;
	};
	return arc;
}
var slice = Array.prototype.slice;
function array(x) {
	return typeof x === "object" && "length" in x ? x : Array.from(x);
}
function Linear(context) {
	this._context = context;
}
Linear.prototype = {
	areaStart: function() {
		this._line = 0;
	},
	areaEnd: function() {
		this._line = NaN;
	},
	lineStart: function() {
		this._point = 0;
	},
	lineEnd: function() {
		if (this._line || this._line !== 0 && this._point === 1) this._context.closePath();
		this._line = 1 - this._line;
	},
	point: function(x, y) {
		x = +x, y = +y;
		switch (this._point) {
			case 0:
				this._point = 1;
				this._line ? this._context.lineTo(x, y) : this._context.moveTo(x, y);
				break;
			case 1: this._point = 2;
			default: this._context.lineTo(x, y);
		}
	}
};
function curveLinear(context) {
	return new Linear(context);
}
function x(p) {
	return p[0];
}
function y(p) {
	return p[1];
}
function line$1(x$1, y$1) {
	var defined = constant(true), context = null, curve = curveLinear, output = null, path = withPath(line);
	x$1 = typeof x$1 === "function" ? x$1 : x$1 === void 0 ? x : constant(x$1);
	y$1 = typeof y$1 === "function" ? y$1 : y$1 === void 0 ? y : constant(y$1);
	function line(data) {
		var i, n = (data = array(data)).length, d, defined0 = false, buffer;
		if (context == null) output = curve(buffer = path());
		for (i = 0; i <= n; ++i) {
			if (!(i < n && defined(d = data[i], i, data)) === defined0) {
				if (defined0 = !defined0) output.lineStart();
				else output.lineEnd();
			}
			if (defined0) output.point(+x$1(d, i, data), +y$1(d, i, data));
		}
		if (buffer) return output = null, buffer + "" || null;
	}
	line.x = function(_) {
		return arguments.length ? (x$1 = typeof _ === "function" ? _ : constant(+_), line) : x$1;
	};
	line.y = function(_) {
		return arguments.length ? (y$1 = typeof _ === "function" ? _ : constant(+_), line) : y$1;
	};
	line.defined = function(_) {
		return arguments.length ? (defined = typeof _ === "function" ? _ : constant(!!_), line) : defined;
	};
	line.curve = function(_) {
		return arguments.length ? (curve = _, context != null && (output = curve(context)), line) : curve;
	};
	line.context = function(_) {
		return arguments.length ? (_ == null ? context = output = null : output = curve(context = _), line) : context;
	};
	return line;
}
function area$1(x0, y0, y1) {
	var x1 = null, defined = constant(true), context = null, curve = curveLinear, output = null, path = withPath(area);
	x0 = typeof x0 === "function" ? x0 : x0 === void 0 ? x : constant(+x0);
	y0 = typeof y0 === "function" ? y0 : y0 === void 0 ? constant(0) : constant(+y0);
	y1 = typeof y1 === "function" ? y1 : y1 === void 0 ? y : constant(+y1);
	function area(data) {
		var i, j, k, n = (data = array(data)).length, d, defined0 = false, buffer, x0z = new Array(n), y0z = new Array(n);
		if (context == null) output = curve(buffer = path());
		for (i = 0; i <= n; ++i) {
			if (!(i < n && defined(d = data[i], i, data)) === defined0) {
				if (defined0 = !defined0) {
					j = i;
					output.areaStart();
					output.lineStart();
				} else {
					output.lineEnd();
					output.lineStart();
					for (k = i - 1; k >= j; --k) output.point(x0z[k], y0z[k]);
					output.lineEnd();
					output.areaEnd();
				}
			}
			if (defined0) {
				x0z[i] = +x0(d, i, data), y0z[i] = +y0(d, i, data);
				output.point(x1 ? +x1(d, i, data) : x0z[i], y1 ? +y1(d, i, data) : y0z[i]);
			}
		}
		if (buffer) return output = null, buffer + "" || null;
	}
	function arealine() {
		return line$1().defined(defined).curve(curve).context(context);
	}
	area.x = function(_) {
		return arguments.length ? (x0 = typeof _ === "function" ? _ : constant(+_), x1 = null, area) : x0;
	};
	area.x0 = function(_) {
		return arguments.length ? (x0 = typeof _ === "function" ? _ : constant(+_), area) : x0;
	};
	area.x1 = function(_) {
		return arguments.length ? (x1 = _ == null ? null : typeof _ === "function" ? _ : constant(+_), area) : x1;
	};
	area.y = function(_) {
		return arguments.length ? (y0 = typeof _ === "function" ? _ : constant(+_), y1 = null, area) : y0;
	};
	area.y0 = function(_) {
		return arguments.length ? (y0 = typeof _ === "function" ? _ : constant(+_), area) : y0;
	};
	area.y1 = function(_) {
		return arguments.length ? (y1 = _ == null ? null : typeof _ === "function" ? _ : constant(+_), area) : y1;
	};
	area.lineX0 = area.lineY0 = function() {
		return arealine().x(x0).y(y0);
	};
	area.lineY1 = function() {
		return arealine().x(x0).y(y1);
	};
	area.lineX1 = function() {
		return arealine().x(x1).y(y0);
	};
	area.defined = function(_) {
		return arguments.length ? (defined = typeof _ === "function" ? _ : constant(!!_), area) : defined;
	};
	area.curve = function(_) {
		return arguments.length ? (curve = _, context != null && (output = curve(context)), area) : curve;
	};
	area.context = function(_) {
		return arguments.length ? (_ == null ? context = output = null : output = curve(context = _), area) : context;
	};
	return area;
}
function descending$1(a, b) {
	return b < a ? -1 : b > a ? 1 : b >= a ? 0 : NaN;
}
function identity(d) {
	return d;
}
function pie$1() {
	var value = identity, sortValues = descending$1, sort = null, startAngle = constant(0), endAngle = constant(tau), padAngle = constant(0);
	function pie(data) {
		var i, n = (data = array(data)).length, j, k, sum = 0, index = new Array(n), arcs = new Array(n), a0 = +startAngle.apply(this, arguments), da = Math.min(tau, Math.max(-tau, endAngle.apply(this, arguments) - a0)), a1, p = Math.min(Math.abs(da) / n, padAngle.apply(this, arguments)), pa = p * (da < 0 ? -1 : 1), v;
		for (i = 0; i < n; ++i) if ((v = arcs[index[i] = i] = +value(data[i], i, data)) > 0) sum += v;
		if (sortValues != null) index.sort(function(i, j) {
			return sortValues(arcs[i], arcs[j]);
		});
		else if (sort != null) index.sort(function(i, j) {
			return sort(data[i], data[j]);
		});
		for (i = 0, k = sum ? (da - n * pa) / sum : 0; i < n; ++i, a0 = a1) j = index[i], v = arcs[j], a1 = a0 + (v > 0 ? v * k : 0) + pa, arcs[j] = {
			data: data[j],
			index: i,
			value: v,
			startAngle: a0,
			endAngle: a1,
			padAngle: p
		};
		return arcs;
	}
	pie.value = function(_) {
		return arguments.length ? (value = typeof _ === "function" ? _ : constant(+_), pie) : value;
	};
	pie.sortValues = function(_) {
		return arguments.length ? (sortValues = _, sort = null, pie) : sortValues;
	};
	pie.sort = function(_) {
		return arguments.length ? (sort = _, sortValues = null, pie) : sort;
	};
	pie.startAngle = function(_) {
		return arguments.length ? (startAngle = typeof _ === "function" ? _ : constant(+_), pie) : startAngle;
	};
	pie.endAngle = function(_) {
		return arguments.length ? (endAngle = typeof _ === "function" ? _ : constant(+_), pie) : endAngle;
	};
	pie.padAngle = function(_) {
		return arguments.length ? (padAngle = typeof _ === "function" ? _ : constant(+_), pie) : padAngle;
	};
	return pie;
}
curveRadial(curveLinear);
function Radial(curve) {
	this._curve = curve;
}
Radial.prototype = {
	areaStart: function() {
		this._curve.areaStart();
	},
	areaEnd: function() {
		this._curve.areaEnd();
	},
	lineStart: function() {
		this._curve.lineStart();
	},
	lineEnd: function() {
		this._curve.lineEnd();
	},
	point: function(a, r) {
		this._curve.point(r * Math.sin(a), r * -Math.cos(a));
	}
};
function curveRadial(curve) {
	function radial(context) {
		return new Radial(curve(context));
	}
	radial._curve = curve;
	return radial;
}
var Bump = class {
	constructor(context, x) {
		this._context = context;
		this._x = x;
	}
	areaStart() {
		this._line = 0;
	}
	areaEnd() {
		this._line = NaN;
	}
	lineStart() {
		this._point = 0;
	}
	lineEnd() {
		if (this._line || this._line !== 0 && this._point === 1) this._context.closePath();
		this._line = 1 - this._line;
	}
	point(x, y) {
		x = +x, y = +y;
		switch (this._point) {
			case 0:
				this._point = 1;
				if (this._line) this._context.lineTo(x, y);
				else this._context.moveTo(x, y);
				break;
			case 1: this._point = 2;
			default: if (this._x) this._context.bezierCurveTo(this._x0 = (this._x0 + x) / 2, this._y0, this._x0, y, x, y);
			else this._context.bezierCurveTo(this._x0, this._y0 = (this._y0 + y) / 2, x, this._y0, x, y);
		}
		this._x0 = x, this._y0 = y;
	}
};
function bumpX(context) {
	return new Bump(context, true);
}
function bumpY(context) {
	return new Bump(context, false);
}
function linkSource(d) {
	return d.source;
}
function linkTarget(d) {
	return d.target;
}
function link(curve) {
	let source = linkSource, target = linkTarget, x$1 = x, y$1 = y, context = null, output = null, path = withPath(link);
	function link() {
		let buffer;
		const argv = slice.call(arguments);
		const s = source.apply(this, argv);
		const t = target.apply(this, argv);
		if (context == null) output = curve(buffer = path());
		output.lineStart();
		argv[0] = s, output.point(+x$1.apply(this, argv), +y$1.apply(this, argv));
		argv[0] = t, output.point(+x$1.apply(this, argv), +y$1.apply(this, argv));
		output.lineEnd();
		if (buffer) return output = null, buffer + "" || null;
	}
	link.source = function(_) {
		return arguments.length ? (source = _, link) : source;
	};
	link.target = function(_) {
		return arguments.length ? (target = _, link) : target;
	};
	link.x = function(_) {
		return arguments.length ? (x$1 = typeof _ === "function" ? _ : constant(+_), link) : x$1;
	};
	link.y = function(_) {
		return arguments.length ? (y$1 = typeof _ === "function" ? _ : constant(+_), link) : y$1;
	};
	link.context = function(_) {
		return arguments.length ? (_ == null ? context = output = null : output = curve(context = _), link) : context;
	};
	return link;
}
function linkHorizontal() {
	return link(bumpX);
}
function linkVertical() {
	return link(bumpY);
}
sqrt(3);
sqrt(1 / 3) * 2;
var kr = sin(pi / 10) / sin(7 * pi / 10);
sin(tau / 10) * kr;
-cos(tau / 10) * kr;
sqrt(3);
sqrt(3);
sqrt(3) / 2;
(1 / sqrt(12) / 2 + 1) * 3;
function noop() {}
function point$3(that, x, y) {
	that._context.bezierCurveTo((2 * that._x0 + that._x1) / 3, (2 * that._y0 + that._y1) / 3, (that._x0 + 2 * that._x1) / 3, (that._y0 + 2 * that._y1) / 3, (that._x0 + 4 * that._x1 + x) / 6, (that._y0 + 4 * that._y1 + y) / 6);
}
function Basis(context) {
	this._context = context;
}
Basis.prototype = {
	areaStart: function() {
		this._line = 0;
	},
	areaEnd: function() {
		this._line = NaN;
	},
	lineStart: function() {
		this._x0 = this._x1 = this._y0 = this._y1 = NaN;
		this._point = 0;
	},
	lineEnd: function() {
		switch (this._point) {
			case 3: point$3(this, this._x1, this._y1);
			case 2: this._context.lineTo(this._x1, this._y1);
		}
		if (this._line || this._line !== 0 && this._point === 1) this._context.closePath();
		this._line = 1 - this._line;
	},
	point: function(x, y) {
		x = +x, y = +y;
		switch (this._point) {
			case 0:
				this._point = 1;
				this._line ? this._context.lineTo(x, y) : this._context.moveTo(x, y);
				break;
			case 1:
				this._point = 2;
				break;
			case 2:
				this._point = 3;
				this._context.lineTo((5 * this._x0 + this._x1) / 6, (5 * this._y0 + this._y1) / 6);
			default: point$3(this, x, y);
		}
		this._x0 = this._x1, this._x1 = x;
		this._y0 = this._y1, this._y1 = y;
	}
};
function basis(context) {
	return new Basis(context);
}
function BasisClosed(context) {
	this._context = context;
}
BasisClosed.prototype = {
	areaStart: noop,
	areaEnd: noop,
	lineStart: function() {
		this._x0 = this._x1 = this._x2 = this._x3 = this._x4 = this._y0 = this._y1 = this._y2 = this._y3 = this._y4 = NaN;
		this._point = 0;
	},
	lineEnd: function() {
		switch (this._point) {
			case 1:
				this._context.moveTo(this._x2, this._y2);
				this._context.closePath();
				break;
			case 2:
				this._context.moveTo((this._x2 + 2 * this._x3) / 3, (this._y2 + 2 * this._y3) / 3);
				this._context.lineTo((this._x3 + 2 * this._x2) / 3, (this._y3 + 2 * this._y2) / 3);
				this._context.closePath();
				break;
			case 3:
				this.point(this._x2, this._y2);
				this.point(this._x3, this._y3);
				this.point(this._x4, this._y4);
		}
	},
	point: function(x, y) {
		x = +x, y = +y;
		switch (this._point) {
			case 0:
				this._point = 1;
				this._x2 = x, this._y2 = y;
				break;
			case 1:
				this._point = 2;
				this._x3 = x, this._y3 = y;
				break;
			case 2:
				this._point = 3;
				this._x4 = x, this._y4 = y;
				this._context.moveTo((this._x0 + 4 * this._x1 + x) / 6, (this._y0 + 4 * this._y1 + y) / 6);
				break;
			default: point$3(this, x, y);
		}
		this._x0 = this._x1, this._x1 = x;
		this._y0 = this._y1, this._y1 = y;
	}
};
function BasisOpen(context) {
	this._context = context;
}
BasisOpen.prototype = {
	areaStart: function() {
		this._line = 0;
	},
	areaEnd: function() {
		this._line = NaN;
	},
	lineStart: function() {
		this._x0 = this._x1 = this._y0 = this._y1 = NaN;
		this._point = 0;
	},
	lineEnd: function() {
		if (this._line || this._line !== 0 && this._point === 3) this._context.closePath();
		this._line = 1 - this._line;
	},
	point: function(x, y) {
		x = +x, y = +y;
		switch (this._point) {
			case 0:
				this._point = 1;
				break;
			case 1:
				this._point = 2;
				break;
			case 2:
				this._point = 3;
				var x0 = (this._x0 + 4 * this._x1 + x) / 6, y0 = (this._y0 + 4 * this._y1 + y) / 6;
				this._line ? this._context.lineTo(x0, y0) : this._context.moveTo(x0, y0);
				break;
			case 3: this._point = 4;
			default: point$3(this, x, y);
		}
		this._x0 = this._x1, this._x1 = x;
		this._y0 = this._y1, this._y1 = y;
	}
};
function Bundle(context, beta) {
	this._basis = new Basis(context);
	this._beta = beta;
}
Bundle.prototype = {
	lineStart: function() {
		this._x = [];
		this._y = [];
		this._basis.lineStart();
	},
	lineEnd: function() {
		var x = this._x, y = this._y, j = x.length - 1;
		if (j > 0) {
			var x0 = x[0], y0 = y[0], dx = x[j] - x0, dy = y[j] - y0, i = -1, t;
			while (++i <= j) {
				t = i / j;
				this._basis.point(this._beta * x[i] + (1 - this._beta) * (x0 + t * dx), this._beta * y[i] + (1 - this._beta) * (y0 + t * dy));
			}
		}
		this._x = this._y = null;
		this._basis.lineEnd();
	},
	point: function(x, y) {
		this._x.push(+x);
		this._y.push(+y);
	}
};
(function custom(beta) {
	function bundle(context) {
		return beta === 1 ? new Basis(context) : new Bundle(context, beta);
	}
	bundle.beta = function(beta) {
		return custom(+beta);
	};
	return bundle;
})(.85);
function point$2(that, x, y) {
	that._context.bezierCurveTo(that._x1 + that._k * (that._x2 - that._x0), that._y1 + that._k * (that._y2 - that._y0), that._x2 + that._k * (that._x1 - x), that._y2 + that._k * (that._y1 - y), that._x2, that._y2);
}
function Cardinal(context, tension) {
	this._context = context;
	this._k = (1 - tension) / 6;
}
Cardinal.prototype = {
	areaStart: function() {
		this._line = 0;
	},
	areaEnd: function() {
		this._line = NaN;
	},
	lineStart: function() {
		this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN;
		this._point = 0;
	},
	lineEnd: function() {
		switch (this._point) {
			case 2:
				this._context.lineTo(this._x2, this._y2);
				break;
			case 3: point$2(this, this._x1, this._y1);
		}
		if (this._line || this._line !== 0 && this._point === 1) this._context.closePath();
		this._line = 1 - this._line;
	},
	point: function(x, y) {
		x = +x, y = +y;
		switch (this._point) {
			case 0:
				this._point = 1;
				this._line ? this._context.lineTo(x, y) : this._context.moveTo(x, y);
				break;
			case 1:
				this._point = 2;
				this._x1 = x, this._y1 = y;
				break;
			case 2: this._point = 3;
			default: point$2(this, x, y);
		}
		this._x0 = this._x1, this._x1 = this._x2, this._x2 = x;
		this._y0 = this._y1, this._y1 = this._y2, this._y2 = y;
	}
};
var cardinal = (function custom(tension) {
	function cardinal(context) {
		return new Cardinal(context, tension);
	}
	cardinal.tension = function(tension) {
		return custom(+tension);
	};
	return cardinal;
})(0);
function CardinalClosed(context, tension) {
	this._context = context;
	this._k = (1 - tension) / 6;
}
CardinalClosed.prototype = {
	areaStart: noop,
	areaEnd: noop,
	lineStart: function() {
		this._x0 = this._x1 = this._x2 = this._x3 = this._x4 = this._x5 = this._y0 = this._y1 = this._y2 = this._y3 = this._y4 = this._y5 = NaN;
		this._point = 0;
	},
	lineEnd: function() {
		switch (this._point) {
			case 1:
				this._context.moveTo(this._x3, this._y3);
				this._context.closePath();
				break;
			case 2:
				this._context.lineTo(this._x3, this._y3);
				this._context.closePath();
				break;
			case 3:
				this.point(this._x3, this._y3);
				this.point(this._x4, this._y4);
				this.point(this._x5, this._y5);
		}
	},
	point: function(x, y) {
		x = +x, y = +y;
		switch (this._point) {
			case 0:
				this._point = 1;
				this._x3 = x, this._y3 = y;
				break;
			case 1:
				this._point = 2;
				this._context.moveTo(this._x4 = x, this._y4 = y);
				break;
			case 2:
				this._point = 3;
				this._x5 = x, this._y5 = y;
				break;
			default: point$2(this, x, y);
		}
		this._x0 = this._x1, this._x1 = this._x2, this._x2 = x;
		this._y0 = this._y1, this._y1 = this._y2, this._y2 = y;
	}
};
(function custom(tension) {
	function cardinal(context) {
		return new CardinalClosed(context, tension);
	}
	cardinal.tension = function(tension) {
		return custom(+tension);
	};
	return cardinal;
})(0);
function CardinalOpen(context, tension) {
	this._context = context;
	this._k = (1 - tension) / 6;
}
CardinalOpen.prototype = {
	areaStart: function() {
		this._line = 0;
	},
	areaEnd: function() {
		this._line = NaN;
	},
	lineStart: function() {
		this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN;
		this._point = 0;
	},
	lineEnd: function() {
		if (this._line || this._line !== 0 && this._point === 3) this._context.closePath();
		this._line = 1 - this._line;
	},
	point: function(x, y) {
		x = +x, y = +y;
		switch (this._point) {
			case 0:
				this._point = 1;
				break;
			case 1:
				this._point = 2;
				break;
			case 2:
				this._point = 3;
				this._line ? this._context.lineTo(this._x2, this._y2) : this._context.moveTo(this._x2, this._y2);
				break;
			case 3: this._point = 4;
			default: point$2(this, x, y);
		}
		this._x0 = this._x1, this._x1 = this._x2, this._x2 = x;
		this._y0 = this._y1, this._y1 = this._y2, this._y2 = y;
	}
};
(function custom(tension) {
	function cardinal(context) {
		return new CardinalOpen(context, tension);
	}
	cardinal.tension = function(tension) {
		return custom(+tension);
	};
	return cardinal;
})(0);
function point$1(that, x, y) {
	var x1 = that._x1, y1 = that._y1, x2 = that._x2, y2 = that._y2;
	if (that._l01_a > epsilon) {
		var a = 2 * that._l01_2a + 3 * that._l01_a * that._l12_a + that._l12_2a, n = 3 * that._l01_a * (that._l01_a + that._l12_a);
		x1 = (x1 * a - that._x0 * that._l12_2a + that._x2 * that._l01_2a) / n;
		y1 = (y1 * a - that._y0 * that._l12_2a + that._y2 * that._l01_2a) / n;
	}
	if (that._l23_a > epsilon) {
		var b = 2 * that._l23_2a + 3 * that._l23_a * that._l12_a + that._l12_2a, m = 3 * that._l23_a * (that._l23_a + that._l12_a);
		x2 = (x2 * b + that._x1 * that._l23_2a - x * that._l12_2a) / m;
		y2 = (y2 * b + that._y1 * that._l23_2a - y * that._l12_2a) / m;
	}
	that._context.bezierCurveTo(x1, y1, x2, y2, that._x2, that._y2);
}
function CatmullRom(context, alpha) {
	this._context = context;
	this._alpha = alpha;
}
CatmullRom.prototype = {
	areaStart: function() {
		this._line = 0;
	},
	areaEnd: function() {
		this._line = NaN;
	},
	lineStart: function() {
		this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN;
		this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
	},
	lineEnd: function() {
		switch (this._point) {
			case 2:
				this._context.lineTo(this._x2, this._y2);
				break;
			case 3: this.point(this._x2, this._y2);
		}
		if (this._line || this._line !== 0 && this._point === 1) this._context.closePath();
		this._line = 1 - this._line;
	},
	point: function(x, y) {
		x = +x, y = +y;
		if (this._point) {
			var x23 = this._x2 - x, y23 = this._y2 - y;
			this._l23_a = Math.sqrt(this._l23_2a = Math.pow(x23 * x23 + y23 * y23, this._alpha));
		}
		switch (this._point) {
			case 0:
				this._point = 1;
				this._line ? this._context.lineTo(x, y) : this._context.moveTo(x, y);
				break;
			case 1:
				this._point = 2;
				break;
			case 2: this._point = 3;
			default: point$1(this, x, y);
		}
		this._l01_a = this._l12_a, this._l12_a = this._l23_a;
		this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a;
		this._x0 = this._x1, this._x1 = this._x2, this._x2 = x;
		this._y0 = this._y1, this._y1 = this._y2, this._y2 = y;
	}
};
(function custom(alpha) {
	function catmullRom(context) {
		return alpha ? new CatmullRom(context, alpha) : new Cardinal(context, 0);
	}
	catmullRom.alpha = function(alpha) {
		return custom(+alpha);
	};
	return catmullRom;
})(.5);
function CatmullRomClosed(context, alpha) {
	this._context = context;
	this._alpha = alpha;
}
CatmullRomClosed.prototype = {
	areaStart: noop,
	areaEnd: noop,
	lineStart: function() {
		this._x0 = this._x1 = this._x2 = this._x3 = this._x4 = this._x5 = this._y0 = this._y1 = this._y2 = this._y3 = this._y4 = this._y5 = NaN;
		this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
	},
	lineEnd: function() {
		switch (this._point) {
			case 1:
				this._context.moveTo(this._x3, this._y3);
				this._context.closePath();
				break;
			case 2:
				this._context.lineTo(this._x3, this._y3);
				this._context.closePath();
				break;
			case 3:
				this.point(this._x3, this._y3);
				this.point(this._x4, this._y4);
				this.point(this._x5, this._y5);
		}
	},
	point: function(x, y) {
		x = +x, y = +y;
		if (this._point) {
			var x23 = this._x2 - x, y23 = this._y2 - y;
			this._l23_a = Math.sqrt(this._l23_2a = Math.pow(x23 * x23 + y23 * y23, this._alpha));
		}
		switch (this._point) {
			case 0:
				this._point = 1;
				this._x3 = x, this._y3 = y;
				break;
			case 1:
				this._point = 2;
				this._context.moveTo(this._x4 = x, this._y4 = y);
				break;
			case 2:
				this._point = 3;
				this._x5 = x, this._y5 = y;
				break;
			default: point$1(this, x, y);
		}
		this._l01_a = this._l12_a, this._l12_a = this._l23_a;
		this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a;
		this._x0 = this._x1, this._x1 = this._x2, this._x2 = x;
		this._y0 = this._y1, this._y1 = this._y2, this._y2 = y;
	}
};
(function custom(alpha) {
	function catmullRom(context) {
		return alpha ? new CatmullRomClosed(context, alpha) : new CardinalClosed(context, 0);
	}
	catmullRom.alpha = function(alpha) {
		return custom(+alpha);
	};
	return catmullRom;
})(.5);
function CatmullRomOpen(context, alpha) {
	this._context = context;
	this._alpha = alpha;
}
CatmullRomOpen.prototype = {
	areaStart: function() {
		this._line = 0;
	},
	areaEnd: function() {
		this._line = NaN;
	},
	lineStart: function() {
		this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN;
		this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
	},
	lineEnd: function() {
		if (this._line || this._line !== 0 && this._point === 3) this._context.closePath();
		this._line = 1 - this._line;
	},
	point: function(x, y) {
		x = +x, y = +y;
		if (this._point) {
			var x23 = this._x2 - x, y23 = this._y2 - y;
			this._l23_a = Math.sqrt(this._l23_2a = Math.pow(x23 * x23 + y23 * y23, this._alpha));
		}
		switch (this._point) {
			case 0:
				this._point = 1;
				break;
			case 1:
				this._point = 2;
				break;
			case 2:
				this._point = 3;
				this._line ? this._context.lineTo(this._x2, this._y2) : this._context.moveTo(this._x2, this._y2);
				break;
			case 3: this._point = 4;
			default: point$1(this, x, y);
		}
		this._l01_a = this._l12_a, this._l12_a = this._l23_a;
		this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a;
		this._x0 = this._x1, this._x1 = this._x2, this._x2 = x;
		this._y0 = this._y1, this._y1 = this._y2, this._y2 = y;
	}
};
(function custom(alpha) {
	function catmullRom(context) {
		return alpha ? new CatmullRomOpen(context, alpha) : new CardinalOpen(context, 0);
	}
	catmullRom.alpha = function(alpha) {
		return custom(+alpha);
	};
	return catmullRom;
})(.5);
function LinearClosed(context) {
	this._context = context;
}
LinearClosed.prototype = {
	areaStart: noop,
	areaEnd: noop,
	lineStart: function() {
		this._point = 0;
	},
	lineEnd: function() {
		if (this._point) this._context.closePath();
	},
	point: function(x, y) {
		x = +x, y = +y;
		if (this._point) this._context.lineTo(x, y);
		else this._point = 1, this._context.moveTo(x, y);
	}
};
function sign(x) {
	return x < 0 ? -1 : 1;
}
function slope3(that, x2, y2) {
	var h0 = that._x1 - that._x0, h1 = x2 - that._x1, s0 = (that._y1 - that._y0) / (h0 || h1 < 0 && -0), s1 = (y2 - that._y1) / (h1 || h0 < 0 && -0), p = (s0 * h1 + s1 * h0) / (h0 + h1);
	return (sign(s0) + sign(s1)) * Math.min(Math.abs(s0), Math.abs(s1), .5 * Math.abs(p)) || 0;
}
function slope2(that, t) {
	var h = that._x1 - that._x0;
	return h ? (3 * (that._y1 - that._y0) / h - t) / 2 : t;
}
function point(that, t0, t1) {
	var x0 = that._x0, y0 = that._y0, x1 = that._x1, y1 = that._y1, dx = (x1 - x0) / 3;
	that._context.bezierCurveTo(x0 + dx, y0 + dx * t0, x1 - dx, y1 - dx * t1, x1, y1);
}
function MonotoneX(context) {
	this._context = context;
}
MonotoneX.prototype = {
	areaStart: function() {
		this._line = 0;
	},
	areaEnd: function() {
		this._line = NaN;
	},
	lineStart: function() {
		this._x0 = this._x1 = this._y0 = this._y1 = this._t0 = NaN;
		this._point = 0;
	},
	lineEnd: function() {
		switch (this._point) {
			case 2:
				this._context.lineTo(this._x1, this._y1);
				break;
			case 3: point(this, this._t0, slope2(this, this._t0));
		}
		if (this._line || this._line !== 0 && this._point === 1) this._context.closePath();
		this._line = 1 - this._line;
	},
	point: function(x, y) {
		var t1 = NaN;
		x = +x, y = +y;
		if (x === this._x1 && y === this._y1) return;
		switch (this._point) {
			case 0:
				this._point = 1;
				this._line ? this._context.lineTo(x, y) : this._context.moveTo(x, y);
				break;
			case 1:
				this._point = 2;
				break;
			case 2:
				this._point = 3;
				point(this, slope2(this, t1 = slope3(this, x, y)), t1);
				break;
			default: point(this, this._t0, t1 = slope3(this, x, y));
		}
		this._x0 = this._x1, this._x1 = x;
		this._y0 = this._y1, this._y1 = y;
		this._t0 = t1;
	}
};
function MonotoneY(context) {
	this._context = new ReflectContext(context);
}
(MonotoneY.prototype = Object.create(MonotoneX.prototype)).point = function(x, y) {
	MonotoneX.prototype.point.call(this, y, x);
};
function ReflectContext(context) {
	this._context = context;
}
ReflectContext.prototype = {
	moveTo: function(x, y) {
		this._context.moveTo(y, x);
	},
	closePath: function() {
		this._context.closePath();
	},
	lineTo: function(x, y) {
		this._context.lineTo(y, x);
	},
	bezierCurveTo: function(x1, y1, x2, y2, x, y) {
		this._context.bezierCurveTo(y1, x1, y2, x2, y, x);
	}
};
function monotoneX(context) {
	return new MonotoneX(context);
}
function Natural(context) {
	this._context = context;
}
Natural.prototype = {
	areaStart: function() {
		this._line = 0;
	},
	areaEnd: function() {
		this._line = NaN;
	},
	lineStart: function() {
		this._x = [];
		this._y = [];
	},
	lineEnd: function() {
		var x = this._x, y = this._y, n = x.length;
		if (n) {
			this._line ? this._context.lineTo(x[0], y[0]) : this._context.moveTo(x[0], y[0]);
			if (n === 2) this._context.lineTo(x[1], y[1]);
			else {
				var px = controlPoints(x), py = controlPoints(y);
				for (var i0 = 0, i1 = 1; i1 < n; ++i0, ++i1) this._context.bezierCurveTo(px[0][i0], py[0][i0], px[1][i0], py[1][i0], x[i1], y[i1]);
			}
		}
		if (this._line || this._line !== 0 && n === 1) this._context.closePath();
		this._line = 1 - this._line;
		this._x = this._y = null;
	},
	point: function(x, y) {
		this._x.push(+x);
		this._y.push(+y);
	}
};
function controlPoints(x) {
	var i, n = x.length - 1, m, a = new Array(n), b = new Array(n), r = new Array(n);
	a[0] = 0, b[0] = 2, r[0] = x[0] + 2 * x[1];
	for (i = 1; i < n - 1; ++i) a[i] = 1, b[i] = 4, r[i] = 4 * x[i] + 2 * x[i + 1];
	a[n - 1] = 2, b[n - 1] = 7, r[n - 1] = 8 * x[n - 1] + x[n];
	for (i = 1; i < n; ++i) m = a[i] / b[i - 1], b[i] -= m, r[i] -= m * r[i - 1];
	a[n - 1] = r[n - 1] / b[n - 1];
	for (i = n - 2; i >= 0; --i) a[i] = (r[i] - a[i + 1]) / b[i];
	b[n - 1] = (x[n] + a[n - 1]) / 2;
	for (i = 0; i < n - 1; ++i) b[i] = 2 * x[i + 1] - a[i + 1];
	return [a, b];
}
function natural(context) {
	return new Natural(context);
}
function Step(context, t) {
	this._context = context;
	this._t = t;
}
Step.prototype = {
	areaStart: function() {
		this._line = 0;
	},
	areaEnd: function() {
		this._line = NaN;
	},
	lineStart: function() {
		this._x = this._y = NaN;
		this._point = 0;
	},
	lineEnd: function() {
		if (0 < this._t && this._t < 1 && this._point === 2) this._context.lineTo(this._x, this._y);
		if (this._line || this._line !== 0 && this._point === 1) this._context.closePath();
		if (this._line >= 0) this._t = 1 - this._t, this._line = 1 - this._line;
	},
	point: function(x, y) {
		x = +x, y = +y;
		switch (this._point) {
			case 0:
				this._point = 1;
				this._line ? this._context.lineTo(x, y) : this._context.moveTo(x, y);
				break;
			case 1: this._point = 2;
			default: if (this._t <= 0) {
				this._context.lineTo(this._x, y);
				this._context.lineTo(x, y);
			} else {
				var x1 = this._x * (1 - this._t) + x * this._t;
				this._context.lineTo(x1, this._y);
				this._context.lineTo(x1, y);
			}
		}
		this._x = x, this._y = y;
	}
};
function step(context) {
	return new Step(context, .5);
}
function none$1(series, order) {
	if (!((n = series.length) > 1)) return;
	for (var i = 1, j, s0, s1 = series[order[0]], n, m = s1.length; i < n; ++i) {
		s0 = s1, s1 = series[order[i]];
		for (j = 0; j < m; ++j) s1[j][1] += s1[j][0] = isNaN(s0[j][1]) ? s0[j][0] : s0[j][1];
	}
}
function none(series) {
	var n = series.length, o = new Array(n);
	while (--n >= 0) o[n] = n;
	return o;
}
function stackValue(d, key) {
	return d[key];
}
function stackSeries(key) {
	const series = [];
	series.key = key;
	return series;
}
function stack() {
	var keys = constant([]), order = none, offset = none$1, value = stackValue;
	function stack(data) {
		var sz = Array.from(keys.apply(this, arguments), stackSeries), i, n = sz.length, j = -1, oz;
		for (const d of data) for (i = 0, ++j; i < n; ++i) (sz[i][j] = [0, +value(d, sz[i].key, j, data)]).data = d;
		for (i = 0, oz = array(order(sz)); i < n; ++i) sz[oz[i]].index = i;
		offset(sz, oz);
		return sz;
	}
	stack.keys = function(_) {
		return arguments.length ? (keys = typeof _ === "function" ? _ : constant(Array.from(_)), stack) : keys;
	};
	stack.value = function(_) {
		return arguments.length ? (value = typeof _ === "function" ? _ : constant(+_), stack) : value;
	};
	stack.order = function(_) {
		return arguments.length ? (order = _ == null ? none : typeof _ === "function" ? _ : constant(Array.from(_)), stack) : order;
	};
	stack.offset = function(_) {
		return arguments.length ? (offset = _ == null ? none$1 : _, stack) : offset;
	};
	return stack;
}
function diverging(series, order) {
	if (!((n = series.length) > 0)) return;
	for (var i, j = 0, d, dy, yp, yn, n, m = series[order[0]].length; j < m; ++j) for (yp = yn = 0, i = 0; i < n; ++i) if ((dy = (d = series[order[i]][j])[1] - d[0]) > 0) d[0] = yp, d[1] = yp += dy;
	else if (dy < 0) d[1] = yn, d[0] = yn += dy;
	else d[0] = 0, d[1] = dy;
}
// node_modules/.pnpm/d3-scale-chromatic@3.1.1/node_modules/d3-scale-chromatic/dist/d3-scale-chromatic.mjs
function colors(specifier) {
	var n = specifier.length / 6 | 0, colors = new Array(n), i = 0;
	while (i < n) colors[i] = "#" + specifier.slice(i * 6, ++i * 6);
	return colors;
}
var category10 = colors("1f77b4ff7f0e2ca02cd627289467bd8c564be377c27f7f7fbcbd2217becf");
colors("7fc97fbeaed4fdc086ffff99386cb0f0027fbf5b17666666");
var Dark2 = colors("1b9e77d95f027570b3e7298a66a61ee6ab02a6761d666666");
colors("4269d0efb118ff725c6cc5b03ca951ff8ab7a463f297bbf59c6b4e9498a0");
var Paired = colors("a6cee31f78b4b2df8a33a02cfb9a99e31a1cfdbf6fff7f00cab2d66a3d9affff99b15928");
var Pastel1 = colors("fbb4aeb3cde3ccebc5decbe4fed9a6ffffcce5d8bdfddaecf2f2f2");
colors("b3e2cdfdcdaccbd5e8f4cae4e6f5c9fff2aef1e2cccccccc");
colors("e41a1c377eb84daf4a984ea3ff7f00ffff33a65628f781bf999999");
var Set2 = colors("66c2a5fc8d628da0cbe78ac3a6d854ffd92fe5c494b3b3b3");
colors("8dd3c7ffffb3bebadafb807280b1d3fdb462b3de69fccde5d9d9d9bc80bdccebc5ffed6f");
var Tableau10 = colors("4e79a7f28e2ce1575976b7b259a14fedc949af7aa1ff9da79c755fbab0ab");
var ramp$1 = (scheme) => rgbBasis(scheme[scheme.length - 1]);
ramp$1(new Array(3).concat("d8b365f5f5f55ab4ac", "a6611adfc27d80cdc1018571", "a6611adfc27df5f5f580cdc1018571", "8c510ad8b365f6e8c3c7eae55ab4ac01665e", "8c510ad8b365f6e8c3f5f5f5c7eae55ab4ac01665e", "8c510abf812ddfc27df6e8c3c7eae580cdc135978f01665e", "8c510abf812ddfc27df6e8c3f5f5f5c7eae580cdc135978f01665e", "5430058c510abf812ddfc27df6e8c3c7eae580cdc135978f01665e003c30", "5430058c510abf812ddfc27df6e8c3f5f5f5c7eae580cdc135978f01665e003c30").map(colors));
ramp$1(new Array(3).concat("af8dc3f7f7f77fbf7b", "7b3294c2a5cfa6dba0008837", "7b3294c2a5cff7f7f7a6dba0008837", "762a83af8dc3e7d4e8d9f0d37fbf7b1b7837", "762a83af8dc3e7d4e8f7f7f7d9f0d37fbf7b1b7837", "762a839970abc2a5cfe7d4e8d9f0d3a6dba05aae611b7837", "762a839970abc2a5cfe7d4e8f7f7f7d9f0d3a6dba05aae611b7837", "40004b762a839970abc2a5cfe7d4e8d9f0d3a6dba05aae611b783700441b", "40004b762a839970abc2a5cfe7d4e8f7f7f7d9f0d3a6dba05aae611b783700441b").map(colors));
ramp$1(new Array(3).concat("e9a3c9f7f7f7a1d76a", "d01c8bf1b6dab8e1864dac26", "d01c8bf1b6daf7f7f7b8e1864dac26", "c51b7de9a3c9fde0efe6f5d0a1d76a4d9221", "c51b7de9a3c9fde0eff7f7f7e6f5d0a1d76a4d9221", "c51b7dde77aef1b6dafde0efe6f5d0b8e1867fbc414d9221", "c51b7dde77aef1b6dafde0eff7f7f7e6f5d0b8e1867fbc414d9221", "8e0152c51b7dde77aef1b6dafde0efe6f5d0b8e1867fbc414d9221276419", "8e0152c51b7dde77aef1b6dafde0eff7f7f7e6f5d0b8e1867fbc414d9221276419").map(colors));
ramp$1(new Array(3).concat("998ec3f7f7f7f1a340", "5e3c99b2abd2fdb863e66101", "5e3c99b2abd2f7f7f7fdb863e66101", "542788998ec3d8daebfee0b6f1a340b35806", "542788998ec3d8daebf7f7f7fee0b6f1a340b35806", "5427888073acb2abd2d8daebfee0b6fdb863e08214b35806", "5427888073acb2abd2d8daebf7f7f7fee0b6fdb863e08214b35806", "2d004b5427888073acb2abd2d8daebfee0b6fdb863e08214b358067f3b08", "2d004b5427888073acb2abd2d8daebf7f7f7fee0b6fdb863e08214b358067f3b08").map(colors));
var RdBu = ramp$1(new Array(3).concat("ef8a62f7f7f767a9cf", "ca0020f4a58292c5de0571b0", "ca0020f4a582f7f7f792c5de0571b0", "b2182bef8a62fddbc7d1e5f067a9cf2166ac", "b2182bef8a62fddbc7f7f7f7d1e5f067a9cf2166ac", "b2182bd6604df4a582fddbc7d1e5f092c5de4393c32166ac", "b2182bd6604df4a582fddbc7f7f7f7d1e5f092c5de4393c32166ac", "67001fb2182bd6604df4a582fddbc7d1e5f092c5de4393c32166ac053061", "67001fb2182bd6604df4a582fddbc7f7f7f7d1e5f092c5de4393c32166ac053061").map(colors));
ramp$1(new Array(3).concat("ef8a62ffffff999999", "ca0020f4a582bababa404040", "ca0020f4a582ffffffbababa404040", "b2182bef8a62fddbc7e0e0e09999994d4d4d", "b2182bef8a62fddbc7ffffffe0e0e09999994d4d4d", "b2182bd6604df4a582fddbc7e0e0e0bababa8787874d4d4d", "b2182bd6604df4a582fddbc7ffffffe0e0e0bababa8787874d4d4d", "67001fb2182bd6604df4a582fddbc7e0e0e0bababa8787874d4d4d1a1a1a", "67001fb2182bd6604df4a582fddbc7ffffffe0e0e0bababa8787874d4d4d1a1a1a").map(colors));
var RdYlBu = ramp$1(new Array(3).concat("fc8d59ffffbf91bfdb", "d7191cfdae61abd9e92c7bb6", "d7191cfdae61ffffbfabd9e92c7bb6", "d73027fc8d59fee090e0f3f891bfdb4575b4", "d73027fc8d59fee090ffffbfe0f3f891bfdb4575b4", "d73027f46d43fdae61fee090e0f3f8abd9e974add14575b4", "d73027f46d43fdae61fee090ffffbfe0f3f8abd9e974add14575b4", "a50026d73027f46d43fdae61fee090e0f3f8abd9e974add14575b4313695", "a50026d73027f46d43fdae61fee090ffffbfe0f3f8abd9e974add14575b4313695").map(colors));
ramp$1(new Array(3).concat("fc8d59ffffbf91cf60", "d7191cfdae61a6d96a1a9641", "d7191cfdae61ffffbfa6d96a1a9641", "d73027fc8d59fee08bd9ef8b91cf601a9850", "d73027fc8d59fee08bffffbfd9ef8b91cf601a9850", "d73027f46d43fdae61fee08bd9ef8ba6d96a66bd631a9850", "d73027f46d43fdae61fee08bffffbfd9ef8ba6d96a66bd631a9850", "a50026d73027f46d43fdae61fee08bd9ef8ba6d96a66bd631a9850006837", "a50026d73027f46d43fdae61fee08bffffbfd9ef8ba6d96a66bd631a9850006837").map(colors));
ramp$1(new Array(3).concat("fc8d59ffffbf99d594", "d7191cfdae61abdda42b83ba", "d7191cfdae61ffffbfabdda42b83ba", "d53e4ffc8d59fee08be6f59899d5943288bd", "d53e4ffc8d59fee08bffffbfe6f59899d5943288bd", "d53e4ff46d43fdae61fee08be6f598abdda466c2a53288bd", "d53e4ff46d43fdae61fee08bffffbfe6f598abdda466c2a53288bd", "9e0142d53e4ff46d43fdae61fee08be6f598abdda466c2a53288bd5e4fa2", "9e0142d53e4ff46d43fdae61fee08bffffbfe6f598abdda466c2a53288bd5e4fa2").map(colors));
ramp$1(new Array(3).concat("e5f5f999d8c92ca25f", "edf8fbb2e2e266c2a4238b45", "edf8fbb2e2e266c2a42ca25f006d2c", "edf8fbccece699d8c966c2a42ca25f006d2c", "edf8fbccece699d8c966c2a441ae76238b45005824", "f7fcfde5f5f9ccece699d8c966c2a441ae76238b45005824", "f7fcfde5f5f9ccece699d8c966c2a441ae76238b45006d2c00441b").map(colors));
ramp$1(new Array(3).concat("e0ecf49ebcda8856a7", "edf8fbb3cde38c96c688419d", "edf8fbb3cde38c96c68856a7810f7c", "edf8fbbfd3e69ebcda8c96c68856a7810f7c", "edf8fbbfd3e69ebcda8c96c68c6bb188419d6e016b", "f7fcfde0ecf4bfd3e69ebcda8c96c68c6bb188419d6e016b", "f7fcfde0ecf4bfd3e69ebcda8c96c68c6bb188419d810f7c4d004b").map(colors));
ramp$1(new Array(3).concat("e0f3dba8ddb543a2ca", "f0f9e8bae4bc7bccc42b8cbe", "f0f9e8bae4bc7bccc443a2ca0868ac", "f0f9e8ccebc5a8ddb57bccc443a2ca0868ac", "f0f9e8ccebc5a8ddb57bccc44eb3d32b8cbe08589e", "f7fcf0e0f3dbccebc5a8ddb57bccc44eb3d32b8cbe08589e", "f7fcf0e0f3dbccebc5a8ddb57bccc44eb3d32b8cbe0868ac084081").map(colors));
ramp$1(new Array(3).concat("fee8c8fdbb84e34a33", "fef0d9fdcc8afc8d59d7301f", "fef0d9fdcc8afc8d59e34a33b30000", "fef0d9fdd49efdbb84fc8d59e34a33b30000", "fef0d9fdd49efdbb84fc8d59ef6548d7301f990000", "fff7ecfee8c8fdd49efdbb84fc8d59ef6548d7301f990000", "fff7ecfee8c8fdd49efdbb84fc8d59ef6548d7301fb300007f0000").map(colors));
ramp$1(new Array(3).concat("ece2f0a6bddb1c9099", "f6eff7bdc9e167a9cf02818a", "f6eff7bdc9e167a9cf1c9099016c59", "f6eff7d0d1e6a6bddb67a9cf1c9099016c59", "f6eff7d0d1e6a6bddb67a9cf3690c002818a016450", "fff7fbece2f0d0d1e6a6bddb67a9cf3690c002818a016450", "fff7fbece2f0d0d1e6a6bddb67a9cf3690c002818a016c59014636").map(colors));
ramp$1(new Array(3).concat("ece7f2a6bddb2b8cbe", "f1eef6bdc9e174a9cf0570b0", "f1eef6bdc9e174a9cf2b8cbe045a8d", "f1eef6d0d1e6a6bddb74a9cf2b8cbe045a8d", "f1eef6d0d1e6a6bddb74a9cf3690c00570b0034e7b", "fff7fbece7f2d0d1e6a6bddb74a9cf3690c00570b0034e7b", "fff7fbece7f2d0d1e6a6bddb74a9cf3690c00570b0045a8d023858").map(colors));
ramp$1(new Array(3).concat("e7e1efc994c7dd1c77", "f1eef6d7b5d8df65b0ce1256", "f1eef6d7b5d8df65b0dd1c77980043", "f1eef6d4b9dac994c7df65b0dd1c77980043", "f1eef6d4b9dac994c7df65b0e7298ace125691003f", "f7f4f9e7e1efd4b9dac994c7df65b0e7298ace125691003f", "f7f4f9e7e1efd4b9dac994c7df65b0e7298ace125698004367001f").map(colors));
ramp$1(new Array(3).concat("fde0ddfa9fb5c51b8a", "feebe2fbb4b9f768a1ae017e", "feebe2fbb4b9f768a1c51b8a7a0177", "feebe2fcc5c0fa9fb5f768a1c51b8a7a0177", "feebe2fcc5c0fa9fb5f768a1dd3497ae017e7a0177", "fff7f3fde0ddfcc5c0fa9fb5f768a1dd3497ae017e7a0177", "fff7f3fde0ddfcc5c0fa9fb5f768a1dd3497ae017e7a017749006a").map(colors));
ramp$1(new Array(3).concat("edf8b17fcdbb2c7fb8", "ffffcca1dab441b6c4225ea8", "ffffcca1dab441b6c42c7fb8253494", "ffffccc7e9b47fcdbb41b6c42c7fb8253494", "ffffccc7e9b47fcdbb41b6c41d91c0225ea80c2c84", "ffffd9edf8b1c7e9b47fcdbb41b6c41d91c0225ea80c2c84", "ffffd9edf8b1c7e9b47fcdbb41b6c41d91c0225ea8253494081d58").map(colors));
ramp$1(new Array(3).concat("f7fcb9addd8e31a354", "ffffccc2e69978c679238443", "ffffccc2e69978c67931a354006837", "ffffccd9f0a3addd8e78c67931a354006837", "ffffccd9f0a3addd8e78c67941ab5d238443005a32", "ffffe5f7fcb9d9f0a3addd8e78c67941ab5d238443005a32", "ffffe5f7fcb9d9f0a3addd8e78c67941ab5d238443006837004529").map(colors));
ramp$1(new Array(3).concat("fff7bcfec44fd95f0e", "ffffd4fed98efe9929cc4c02", "ffffd4fed98efe9929d95f0e993404", "ffffd4fee391fec44ffe9929d95f0e993404", "ffffd4fee391fec44ffe9929ec7014cc4c028c2d04", "ffffe5fff7bcfee391fec44ffe9929ec7014cc4c028c2d04", "ffffe5fff7bcfee391fec44ffe9929ec7014cc4c02993404662506").map(colors));
ramp$1(new Array(3).concat("ffeda0feb24cf03b20", "ffffb2fecc5cfd8d3ce31a1c", "ffffb2fecc5cfd8d3cf03b20bd0026", "ffffb2fed976feb24cfd8d3cf03b20bd0026", "ffffb2fed976feb24cfd8d3cfc4e2ae31a1cb10026", "ffffccffeda0fed976feb24cfd8d3cfc4e2ae31a1cb10026", "ffffccffeda0fed976feb24cfd8d3cfc4e2ae31a1cbd0026800026").map(colors));
var Blues = ramp$1(new Array(3).concat("deebf79ecae13182bd", "eff3ffbdd7e76baed62171b5", "eff3ffbdd7e76baed63182bd08519c", "eff3ffc6dbef9ecae16baed63182bd08519c", "eff3ffc6dbef9ecae16baed64292c62171b5084594", "f7fbffdeebf7c6dbef9ecae16baed64292c62171b5084594", "f7fbffdeebf7c6dbef9ecae16baed64292c62171b508519c08306b").map(colors));
var Greens = ramp$1(new Array(3).concat("e5f5e0a1d99b31a354", "edf8e9bae4b374c476238b45", "edf8e9bae4b374c47631a354006d2c", "edf8e9c7e9c0a1d99b74c47631a354006d2c", "edf8e9c7e9c0a1d99b74c47641ab5d238b45005a32", "f7fcf5e5f5e0c7e9c0a1d99b74c47641ab5d238b45005a32", "f7fcf5e5f5e0c7e9c0a1d99b74c47641ab5d238b45006d2c00441b").map(colors));
ramp$1(new Array(3).concat("f0f0f0bdbdbd636363", "f7f7f7cccccc969696525252", "f7f7f7cccccc969696636363252525", "f7f7f7d9d9d9bdbdbd969696636363252525", "f7f7f7d9d9d9bdbdbd969696737373525252252525", "fffffff0f0f0d9d9d9bdbdbd969696737373525252252525", "fffffff0f0f0d9d9d9bdbdbd969696737373525252252525000000").map(colors));
var Purples = ramp$1(new Array(3).concat("efedf5bcbddc756bb1", "f2f0f7cbc9e29e9ac86a51a3", "f2f0f7cbc9e29e9ac8756bb154278f", "f2f0f7dadaebbcbddc9e9ac8756bb154278f", "f2f0f7dadaebbcbddc9e9ac8807dba6a51a34a1486", "fcfbfdefedf5dadaebbcbddc9e9ac8807dba6a51a34a1486", "fcfbfdefedf5dadaebbcbddc9e9ac8807dba6a51a354278f3f007d").map(colors));
var Reds = ramp$1(new Array(3).concat("fee0d2fc9272de2d26", "fee5d9fcae91fb6a4acb181d", "fee5d9fcae91fb6a4ade2d26a50f15", "fee5d9fcbba1fc9272fb6a4ade2d26a50f15", "fee5d9fcbba1fc9272fb6a4aef3b2ccb181d99000d", "fff5f0fee0d2fcbba1fc9272fb6a4aef3b2ccb181d99000d", "fff5f0fee0d2fcbba1fc9272fb6a4aef3b2ccb181da50f1567000d").map(colors));
var Oranges = ramp$1(new Array(3).concat("fee6cefdae6be6550d", "feeddefdbe85fd8d3cd94701", "feeddefdbe85fd8d3ce6550da63603", "feeddefdd0a2fdae6bfd8d3ce6550da63603", "feeddefdd0a2fdae6bfd8d3cf16913d948018c2d04", "fff5ebfee6cefdd0a2fdae6bfd8d3cf16913d948018c2d04", "fff5ebfee6cefdd0a2fdae6bfd8d3cf16913d94801a636037f2704").map(colors));
function cividis(t) {
	t = Math.max(0, Math.min(1, t));
	return "rgb(" + Math.max(0, Math.min(255, Math.round(-4.54 - t * (35.34 - t * (2381.73 - t * (6402.7 - t * (7024.72 - t * 2710.57))))))) + ", " + Math.max(0, Math.min(255, Math.round(32.49 + t * (170.73 + t * (52.82 - t * (131.46 - t * (176.58 - t * 67.37))))))) + ", " + Math.max(0, Math.min(255, Math.round(81.24 + t * (442.36 - t * (2482.43 - t * (6167.24 - t * (6614.94 - t * 2475.67))))))) + ")";
}
cubehelixLong(cubehelix$1(300, .5, 0), cubehelix$1(-240, .5, 1));
cubehelixLong(cubehelix$1(-100, .75, .35), cubehelix$1(80, 1.5, .8));
cubehelixLong(cubehelix$1(260, .75, .35), cubehelix$1(80, 1.5, .8));
cubehelix$1();
rgb$1();
function turbo(t) {
	t = Math.max(0, Math.min(1, t));
	return "rgb(" + Math.max(0, Math.min(255, Math.round(34.61 + t * (1172.33 - t * (10793.56 - t * (33300.12 - t * (38394.49 - t * 14825.05))))))) + ", " + Math.max(0, Math.min(255, Math.round(23.31 + t * (557.33 + t * (1225.33 - t * (3574.96 - t * (1073.77 + t * 707.56))))))) + ", " + Math.max(0, Math.min(255, Math.round(27.2 + t * (3211.1 - t * (15327.97 - t * (27814 - t * (22569.18 - t * 6838.66))))))) + ")";
}
function ramp(range) {
	var n = range.length;
	return function(t) {
		return range[Math.max(0, Math.min(n - 1, Math.floor(t * n)))];
	};
}
var viridis = ramp(colors("44015444025645045745055946075a46085c460a5d460b5e470d60470e6147106347116447136548146748166848176948186a481a6c481b6d481c6e481d6f481f70482071482173482374482475482576482677482878482979472a7a472c7a472d7b472e7c472f7d46307e46327e46337f463480453581453781453882443983443a83443b84433d84433e85423f854240864241864142874144874045884046883f47883f48893e49893e4a893e4c8a3d4d8a3d4e8a3c4f8a3c508b3b518b3b528b3a538b3a548c39558c39568c38588c38598c375a8c375b8d365c8d365d8d355e8d355f8d34608d34618d33628d33638d32648e32658e31668e31678e31688e30698e306a8e2f6b8e2f6c8e2e6d8e2e6e8e2e6f8e2d708e2d718e2c718e2c728e2c738e2b748e2b758e2a768e2a778e2a788e29798e297a8e297b8e287c8e287d8e277e8e277f8e27808e26818e26828e26828e25838e25848e25858e24868e24878e23888e23898e238a8d228b8d228c8d228d8d218e8d218f8d21908d21918c20928c20928c20938c1f948c1f958b1f968b1f978b1f988b1f998a1f9a8a1e9b8a1e9c891e9d891f9e891f9f881fa0881fa1881fa1871fa28720a38620a48621a58521a68522a78522a88423a98324aa8325ab8225ac8226ad8127ad8128ae8029af7f2ab07f2cb17e2db27d2eb37c2fb47c31b57b32b67a34b67935b77937b87838b9773aba763bbb753dbc743fbc7340bd7242be7144bf7046c06f48c16e4ac16d4cc26c4ec36b50c46a52c56954c56856c66758c7655ac8645cc8635ec96260ca6063cb5f65cb5e67cc5c69cd5b6ccd5a6ece5870cf5773d05675d05477d1537ad1517cd2507fd34e81d34d84d44b86d54989d5488bd6468ed64590d74393d74195d84098d83e9bd93c9dd93ba0da39a2da37a5db36a8db34aadc32addc30b0dd2fb2dd2db5de2bb8de29bade28bddf26c0df25c2df23c5e021c8e020cae11fcde11dd0e11cd2e21bd5e21ad8e219dae319dde318dfe318e2e418e5e419e7e419eae51aece51befe51cf1e51df4e61ef6e620f8e621fbe723fde725"));
var magma = ramp(colors("00000401000501010601010802010902020b02020d03030f03031204041405041606051806051a07061c08071e0907200a08220b09240c09260d0a290e0b2b100b2d110c2f120d31130d34140e36150e38160f3b180f3d19103f1a10421c10441d11471e114920114b21114e22115024125325125527125829115a2a115c2c115f2d11612f116331116533106734106936106b38106c390f6e3b0f703d0f713f0f72400f74420f75440f764510774710784910784a10794c117a4e117b4f127b51127c52137c54137d56147d57157e59157e5a167e5c167f5d177f5f187f601880621980641a80651a80671b80681c816a1c816b1d816d1d816e1e81701f81721f817320817521817621817822817922827b23827c23827e24828025828125818326818426818627818827818928818b29818c29818e2a81902a81912b81932b80942c80962c80982d80992d809b2e7f9c2e7f9e2f7fa02f7fa1307ea3307ea5317ea6317da8327daa337dab337cad347cae347bb0357bb2357bb3367ab5367ab73779b83779ba3878bc3978bd3977bf3a77c03a76c23b75c43c75c53c74c73d73c83e73ca3e72cc3f71cd4071cf4070d0416fd2426fd3436ed5446dd6456cd8456cd9466bdb476adc4869de4968df4a68e04c67e24d66e34e65e44f64e55064e75263e85362e95462ea5661eb5760ec5860ed5a5fee5b5eef5d5ef05f5ef1605df2625df2645cf3655cf4675cf4695cf56b5cf66c5cf66e5cf7705cf7725cf8745cf8765cf9785df9795df97b5dfa7d5efa7f5efa815ffb835ffb8560fb8761fc8961fc8a62fc8c63fc8e64fc9065fd9266fd9467fd9668fd9869fd9a6afd9b6bfe9d6cfe9f6dfea16efea36ffea571fea772fea973feaa74feac76feae77feb078feb27afeb47bfeb67cfeb77efeb97ffebb81febd82febf84fec185fec287fec488fec68afec88cfeca8dfecc8ffecd90fecf92fed194fed395fed597fed799fed89afdda9cfddc9efddea0fde0a1fde2a3fde3a5fde5a7fde7a9fde9aafdebacfcecaefceeb0fcf0b2fcf2b4fcf4b6fcf6b8fcf7b9fcf9bbfcfbbdfcfdbf"));
var inferno = ramp(colors("00000401000501010601010802010a02020c02020e03021004031204031405041706041907051b08051d09061f0a07220b07240c08260d08290e092b10092d110a30120a32140b34150b37160b39180c3c190c3e1b0c411c0c431e0c451f0c48210c4a230c4c240c4f260c51280b53290b552b0b572d0b592f0a5b310a5c320a5e340a5f3609613809623909633b09643d09653e0966400a67420a68440a68450a69470b6a490b6a4a0c6b4c0c6b4d0d6c4f0d6c510e6c520e6d540f6d550f6d57106e59106e5a116e5c126e5d126e5f136e61136e62146e64156e65156e67166e69166e6a176e6c186e6d186e6f196e71196e721a6e741a6e751b6e771c6d781c6d7a1d6d7c1d6d7d1e6d7f1e6c801f6c82206c84206b85216b87216b88226a8a226a8c23698d23698f24699025689225689326679526679727669827669a28659b29649d29649f2a63a02a63a22b62a32c61a52c60a62d60a82e5fa92e5eab2f5ead305dae305cb0315bb1325ab3325ab43359b63458b73557b93556ba3655bc3754bd3853bf3952c03a51c13a50c33b4fc43c4ec63d4dc73e4cc83f4bca404acb4149cc4248ce4347cf4446d04545d24644d34743d44842d54a41d74b3fd84c3ed94d3dda4e3cdb503bdd513ade5238df5337e05536e15635e25734e35933e45a31e55c30e65d2fe75e2ee8602de9612bea632aeb6429eb6628ec6726ed6925ee6a24ef6c23ef6e21f06f20f1711ff1731df2741cf3761bf37819f47918f57b17f57d15f67e14f68013f78212f78410f8850ff8870ef8890cf98b0bf98c0af98e09fa9008fa9207fa9407fb9606fb9706fb9906fb9b06fb9d07fc9f07fca108fca309fca50afca60cfca80dfcaa0ffcac11fcae12fcb014fcb216fcb418fbb61afbb81dfbba1ffbbc21fbbe23fac026fac228fac42afac62df9c72ff9c932f9cb35f8cd37f8cf3af7d13df7d340f6d543f6d746f5d949f5db4cf4dd4ff4df53f4e156f3e35af3e55df2e661f2e865f2ea69f1ec6df1ed71f1ef75f1f179f2f27df2f482f3f586f3f68af4f88ef5f992f6fa96f8fb9af9fc9dfafda1fcffa4"));
var plasma = ramp(colors("0d088710078813078916078a19068c1b068d1d068e20068f2206902406912605912805922a05932c05942e05952f059631059733059735049837049938049a3a049a3c049b3e049c3f049c41049d43039e44039e46039f48039f4903a04b03a14c02a14e02a25002a25102a35302a35502a45601a45801a45901a55b01a55c01a65e01a66001a66100a76300a76400a76600a76700a86900a86a00a86c00a86e00a86f00a87100a87201a87401a87501a87701a87801a87a02a87b02a87d03a87e03a88004a88104a78305a78405a78606a68707a68808a68a09a58b0aa58d0ba58e0ca48f0da4910ea3920fa39410a29511a19613a19814a099159f9a169f9c179e9d189d9e199da01a9ca11b9ba21d9aa31e9aa51f99a62098a72197a82296aa2395ab2494ac2694ad2793ae2892b02991b12a90b22b8fb32c8eb42e8db52f8cb6308bb7318ab83289ba3388bb3488bc3587bd3786be3885bf3984c03a83c13b82c23c81c33d80c43e7fc5407ec6417dc7427cc8437bc9447aca457acb4679cc4778cc4977cd4a76ce4b75cf4c74d04d73d14e72d24f71d35171d45270d5536fd5546ed6556dd7566cd8576bd9586ada5a6ada5b69db5c68dc5d67dd5e66de5f65de6164df6263e06363e16462e26561e26660e3685fe4695ee56a5de56b5de66c5ce76e5be76f5ae87059e97158e97257ea7457eb7556eb7655ec7754ed7953ed7a52ee7b51ef7c51ef7e50f07f4ff0804ef1814df1834cf2844bf3854bf3874af48849f48948f58b47f58c46f68d45f68f44f79044f79143f79342f89441f89540f9973ff9983ef99a3efa9b3dfa9c3cfa9e3bfb9f3afba139fba238fca338fca537fca636fca835fca934fdab33fdac33fdae32fdaf31fdb130fdb22ffdb42ffdb52efeb72dfeb82cfeba2cfebb2bfebd2afebe2afec029fdc229fdc328fdc527fdc627fdc827fdca26fdcb26fccd25fcce25fcd025fcd225fbd324fbd524fbd724fad824fada24f9dc24f9dd25f8df25f8e125f7e225f7e425f6e626f6e826f5e926f5eb27f4ed27f3ee27f3f027f2f227f1f426f1f525f0f724f0f921"));
// src/viz/options.ts
var VizError = class extends Error {
	constructor(code, message) {
		super(message);
		this.code = code;
		this.name = "VizError";
	}
};
/** Hard limits keep a single reporter call cheap enough for a running project. */
var LIMITS = Object.freeze({
	inputLength: 65536,
	points: 2e3,
	hierarchyNodes: 1e3,
	hierarchyDepth: 32,
	matrixCells: 1e4,
	labelLength: 64,
	titleLength: 120,
	minSize: 32,
	maxSize: 4096
});
/** Typed without d3's own declarations, so the published .d.ts files need no d3 types. */
var schemes = (table) => Object.freeze(table);
var CATEGORICAL_SCHEMES = schemes({
	tableau10: Tableau10,
	category10,
	set2: Set2,
	dark2: Dark2,
	paired: Paired,
	pastel1: Pastel1
});
var SEQUENTIAL_SCHEMES = schemes({
	blues: Blues,
	greens: Greens,
	oranges: Oranges,
	reds: Reds,
	purples: Purples,
	viridis,
	magma,
	inferno,
	plasma,
	cividis,
	turbo,
	rdylbu: RdYlBu,
	rdbu: RdBu
});
var DEFAULT_OPTIONS = Object.freeze({
	width: 480,
	height: 300,
	title: "",
	color: void 0,
	scheme: void 0,
	background: void 0,
	textColor: "#333333",
	fontFamily: "system-ui, sans-serif",
	fontSize: 11,
	labels: false,
	grid: true,
	axes: true,
	legend: true,
	xLabel: "",
	yLabel: "",
	curve: "linear",
	orientation: "vertical",
	stacked: false,
	points: true,
	bins: 10,
	innerRadius: 0,
	min: void 0,
	max: void 0,
	format: void 0,
	direction: "down",
	radius: 3,
	sort: "none",
	padding: .2
});
var CURVES$1 = [
	"linear",
	"monotone",
	"step",
	"natural",
	"cardinal",
	"basis"
];
var NAMED_COLORS = /* @__PURE__ */ new Set([
	"black",
	"white",
	"gray",
	"grey",
	"silver",
	"red",
	"maroon",
	"orange",
	"gold",
	"yellow",
	"olive",
	"lime",
	"green",
	"teal",
	"aqua",
	"cyan",
	"blue",
	"navy",
	"purple",
	"fuchsia",
	"magenta",
	"pink",
	"brown",
	"transparent",
	"none",
	"steelblue",
	"tomato",
	"crimson",
	"coral",
	"salmon",
	"indigo",
	"violet",
	"orchid",
	"skyblue",
	"royalblue",
	"seagreen",
	"forestgreen",
	"darkorange",
	"slategray",
	"lightgray",
	"darkgray",
	"whitesmoke"
]);
/** Only colours that cannot break out of an attribute or reference external resources. */
function isSafeColor(value) {
	return /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/iu.test(value) || /^(?:rgb|hsl)a?\(\s*[-\d.%]+\s*,\s*[-\d.%]+\s*,\s*[-\d.%]+\s*(?:,\s*[\d.%]+\s*)?\)$/iu.test(value) || NAMED_COLORS.has(value.toLowerCase());
}
function fail(message) {
	throw new VizError("INVALID_OPTIONS", message);
}
function bool(value, key) {
	if (typeof value === "boolean") return value;
	if (value === "true" || value === 1) return true;
	if (value === "false" || value === 0) return false;
	return fail(`${key} must be a boolean`);
}
function number(value, key, min, max) {
	const n = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
	if (typeof n !== "number" || !Number.isFinite(n) || n < min || n > max) fail(`${key} must be a number in ${min}..${max}`);
	return n;
}
function text(value, key, limit) {
	if (typeof value !== "string" && typeof value !== "number") fail(`${key} must be text`);
	return String(value).slice(0, limit);
}
function color(value, key) {
	if (typeof value !== "string" || !isSafeColor(value.trim())) fail(`${key} must be a hex, rgb(), hsl() or basic named colour`);
	return value.trim();
}
function oneOf(value, key, allowed) {
	if (typeof value !== "string" || !allowed.includes(value)) fail(`${key} must be one of ${allowed.join(", ")}`);
	return value;
}
var parsers = {
	width: (v) => number(v, "width", LIMITS.minSize, LIMITS.maxSize),
	height: (v) => number(v, "height", LIMITS.minSize, LIMITS.maxSize),
	title: (v) => text(v, "title", LIMITS.titleLength),
	color: (v) => color(v, "color"),
	scheme: (v) => oneOf(v, "scheme", [...Object.keys(CATEGORICAL_SCHEMES), ...Object.keys(SEQUENTIAL_SCHEMES)]),
	background: (v) => color(v, "background"),
	textColor: (v) => color(v, "textColor"),
	fontFamily: (v) => {
		const family = text(v, "fontFamily", 80);
		if (!/^[\p{L}\p{N} ,'-]+$/u.test(family)) fail("fontFamily contains unsupported characters");
		return family;
	},
	fontSize: (v) => number(v, "fontSize", 6, 48),
	labels: (v) => bool(v, "labels"),
	grid: (v) => bool(v, "grid"),
	axes: (v) => bool(v, "axes"),
	legend: (v) => bool(v, "legend"),
	xLabel: (v) => text(v, "xLabel", LIMITS.labelLength),
	yLabel: (v) => text(v, "yLabel", LIMITS.labelLength),
	curve: (v) => oneOf(v, "curve", CURVES$1),
	orientation: (v) => oneOf(v, "orientation", ["vertical", "horizontal"]),
	stacked: (v) => bool(v, "stacked"),
	points: (v) => bool(v, "points"),
	bins: (v) => Math.round(number(v, "bins", 1, 100)),
	innerRadius: (v) => number(v, "innerRadius", 0, .95),
	min: (v) => number(v, "min", -Number.MAX_VALUE, Number.MAX_VALUE),
	max: (v) => number(v, "max", -Number.MAX_VALUE, Number.MAX_VALUE),
	format: (v) => {
		const spec = text(v, "format", 32);
		if (!/^[\s\S]?[<>=^]?[-+( ]?[$#]?0?\d*,?(?:\.\d+)?~?[%bcdeEfgGnosxX]?$/u.test(spec)) fail("format is not a d3-format specifier");
		return spec;
	},
	direction: (v) => oneOf(v, "direction", ["down", "right"]),
	radius: (v) => number(v, "radius", 0, 40),
	sort: (v) => oneOf(v, "sort", [
		"none",
		"ascending",
		"descending"
	]),
	padding: (v) => number(v, "padding", 0, .9)
};
/** Merge user options over the defaults, rejecting unknown keys so typos are noticed. */
function resolveOptions(input, defaults = {}) {
	const resolved = {
		...DEFAULT_OPTIONS,
		...defaults
	};
	if (input === void 0 || input === null || input === "") return resolved;
	let source = input;
	if (typeof source === "string") {
		if (source.length > 4096) fail("options are too long");
		try {
			source = JSON.parse(source);
		} catch {
			fail("options must be a JSON object");
		}
	}
	if (typeof source !== "object" || source === null || Array.isArray(source)) fail("options must be a JSON object");
	for (const [key, value] of Object.entries(source)) {
		if (!Object.hasOwn(parsers, key)) fail(`unknown option ${key}`);
		if (value === null) continue;
		resolved[key] = parsers[key](value);
	}
	if (resolved.min !== void 0 && resolved.max !== void 0 && resolved.min >= resolved.max) fail("min must be less than max");
	return resolved;
}
function categoricalColors(options) {
	const scheme = options.scheme && Object.hasOwn(CATEGORICAL_SCHEMES, options.scheme) ? CATEGORICAL_SCHEMES[options.scheme] : CATEGORICAL_SCHEMES.tableau10;
	return options.color ? [options.color, ...scheme.filter((c) => c !== options.color)] : scheme;
}
function sequentialInterpolator(options, fallback = "blues") {
	return options.scheme && Object.hasOwn(SEQUENTIAL_SCHEMES, options.scheme) ? SEQUENTIAL_SCHEMES[options.scheme] : SEQUENTIAL_SCHEMES[fallback];
}
// src/viz/data.ts
function invalid(message) {
	throw new VizError("INVALID_DATA", message);
}
function parseJson(input) {
	if (typeof input !== "string") return input;
	if (input.length > LIMITS.inputLength) throw new VizError("INPUT_TOO_LARGE", `input exceeds ${LIMITS.inputLength} characters`);
	try {
		return JSON.parse(input);
	} catch {
		throw new VizError("INVALID_JSON", "input is not valid JSON");
	}
}
var isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var isNum = (v) => typeof v === "number" && Number.isFinite(v);
function value(v, where) {
	if (v === null || v === void 0) return NaN;
	if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
	if (!isNum(v)) invalid(`${where} must be a finite number or null`);
	return v;
}
function label(v) {
	const text = v === null || v === void 0 ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
	return text.length > LIMITS.labelLength ? text.slice(0, LIMITS.labelLength - 1) + "…" : text;
}
function limit(count, max = LIMITS.points) {
	if (count > max) throw new VizError("TOO_MANY_ITEMS", `at most ${max} items are supported`);
}
var LABEL_KEYS = [
	"label",
	"name",
	"key",
	"category"
];
function firstKey(record, keys) {
	return keys.find((k) => Object.hasOwn(record, k));
}
/**
* Accepted shapes:
* - `[3, 1, 4]`
* - `{"a": 3, "b": 1}`
* - `[["a", 3], ["b", 1]]` or `[["a", 3, 5], ...]` for several series
* - `[{"label": "a", "value": 3}]` (also name/key/category as the label)
* - `[{"month": "Jan", "apples": 3, "pears": 5}]`: the first text column labels, numeric columns are series
* - `[[1, 2, 3], [4, 5, 6]]`: one series per inner array
* - `{"labels": [...], "series": [{"name": "s", "values": [...]}]}`
*/
function toCategoryData(data) {
	if (isRecord(data)) {
		if (Array.isArray(data["labels"]) && Array.isArray(data["series"])) {
			const labels = data["labels"].map(label);
			return checked({
				labels,
				series: data["series"].map((s, i) => {
					if (!isRecord(s) || !Array.isArray(s["values"])) invalid("each series needs a values array");
					if (s["values"].length !== labels.length) invalid("each series needs one value per label");
					return {
						name: label(s["name"] ?? `series ${i + 1}`),
						values: s["values"].map((v, j) => value(v, `series[${i}][${j}]`))
					};
				})
			});
		}
		const entries = Object.entries(data);
		return checked({
			labels: entries.map(([k]) => label(k)),
			series: [{
				name: "value",
				values: entries.map(([k, v]) => value(v, k))
			}]
		});
	}
	if (!Array.isArray(data) || data.length === 0) invalid("expected a non-empty array or object");
	limit(data.length);
	if (data.every((v) => v === null || isNum(v) || typeof v === "string" && Number.isFinite(Number(v)) && v.trim() !== "")) return checked({
		labels: data.map((_, i) => String(i)),
		series: [{
			name: "value",
			values: data.map((v, i) => value(v, `[${i}]`))
		}]
	});
	if (data.every(Array.isArray)) {
		const rows = data;
		if (rows.every((r) => typeof r[0] === "string")) {
			const width = Math.max(...rows.map((r) => r.length)) - 1;
			if (width < 1) invalid("each [label, value] row needs a value");
			return checked({
				labels: rows.map((r) => label(r[0])),
				series: Array.from({ length: width }, (_, s) => ({
					name: width === 1 ? "value" : `series ${s + 1}`,
					values: rows.map((r, i) => value(r[s + 1], `[${i}][${s + 1}]`))
				}))
			});
		}
		const length = Math.max(...rows.map((r) => r.length));
		return checked({
			labels: Array.from({ length }, (_, i) => String(i)),
			series: rows.map((r, s) => ({
				name: `series ${s + 1}`,
				values: Array.from({ length }, (_, i) => value(r[i], `[${s}][${i}]`))
			}))
		});
	}
	if (data.every(isRecord)) {
		const records = data;
		const first = records[0];
		const labelKey = firstKey(first, LABEL_KEYS) ?? Object.keys(first).find((k) => typeof first[k] === "string") ?? (Object.hasOwn(first, "x") ? "x" : void 0);
		const numericKeys = Object.hasOwn(first, "value") ? ["value"] : [...new Set(records.flatMap(Object.keys))].filter((k) => k !== labelKey && records.some((r) => isNum(r[k])));
		if (numericKeys.length === 0) invalid("records need at least one numeric field");
		return checked({
			labels: records.map((r, i) => labelKey ? label(r[labelKey]) : String(i)),
			series: numericKeys.map((k) => ({
				name: label(k),
				values: records.map((r, i) => value(r[k], `[${i}].${k}`))
			}))
		});
	}
	return invalid("unsupported array shape");
}
function checked(data) {
	if (data.labels.length === 0) invalid("expected at least one value");
	limit(data.labels.length * data.series.length);
	if (data.series.every((s) => s.values.every(Number.isNaN))) invalid("expected at least one number");
	return data;
}
/**
* Accepted shapes: `[[x, y], ...]`, `[[x, y, size], ...]`, `[{"x": 1, "y": 2, "size": 3, "group": "a"}]`,
* a plain number array, whose x is the index, and a record of numbers, whose keys label the points.
*/
function toPoints(data) {
	if (isRecord(data)) {
		const entries = Object.entries(data);
		limit(entries.length);
		data = entries.map(([k, v], i) => ({
			x: i,
			y: v,
			label: k
		}));
	}
	if (!Array.isArray(data) || data.length === 0) invalid("expected a non-empty array of points");
	limit(data.length);
	const points = data.map((p, i) => {
		if (isNum(p)) return {
			x: i,
			y: p,
			size: void 0,
			group: void 0,
			label: void 0
		};
		if (Array.isArray(p)) {
			if (p.length < 2) invalid(`point ${i} needs x and y`);
			return {
				x: value(p[0], `[${i}][0]`),
				y: value(p[1], `[${i}][1]`),
				size: p.length > 2 ? value(p[2], `[${i}][2]`) : void 0,
				group: p.length > 3 ? label(p[3]) : void 0,
				label: void 0
			};
		}
		if (isRecord(p)) {
			const group = p["group"] ?? p["series"] ?? p["category"];
			const name = p["label"] ?? p["name"];
			return {
				x: value(p["x"], `[${i}].x`),
				y: value(p["y"], `[${i}].y`),
				size: p["size"] === void 0 ? void 0 : value(p["size"], `[${i}].size`),
				group: group === void 0 ? void 0 : label(group),
				label: name === void 0 ? void 0 : label(name)
			};
		}
		return invalid(`point ${i} must be a number, [x, y] or {x, y}`);
	});
	if (!points.some((p) => Number.isFinite(p.x) && Number.isFinite(p.y))) invalid("expected at least one point");
	return points;
}
/** True when the data looks like numeric x/y points rather than categories. */
function isPointData(data) {
	return Array.isArray(data) && data.length > 0 && data.every((p) => Array.isArray(p) && p.length >= 2 && isNum(p[0]) && (isNum(p[1]) || p[1] === null) || isRecord(p) && isNum(p["x"]) && (isNum(p["y"]) || p["y"] === null));
}
function toNumbers(data) {
	if (isRecord(data)) data = Object.values(data);
	if (!Array.isArray(data)) invalid("expected an array or record of numbers");
	limit(data.length);
	const values = data.map((v, i) => value(v, `[${i}]`)).filter(Number.isFinite);
	if (values.length === 0) invalid("expected at least one number");
	return values;
}
/**
* Accepted shapes: `[[1, 2], [3, 4]]`, `{"rows": [...], "columns": [...], "values": [[...]]}`,
* `{"a": {"x": 1, "y": 2}, "b": {...}}`, a table of records labelled by its first text column, and a
* single row given as a number array or a record of numbers.
*/
function toMatrix(data) {
	let result;
	if (isRecord(data) && Array.isArray(data["values"])) {
		const values = data["values"].map((row, r) => {
			if (!Array.isArray(row)) invalid("values must be an array of rows");
			return row.map((v, c) => value(v, `values[${r}][${c}]`));
		});
		const columnCount = Math.max(0, ...values.map((r) => r.length));
		result = {
			rows: Array.isArray(data["rows"]) ? data["rows"].map(label) : values.map((_, i) => String(i)),
			columns: Array.isArray(data["columns"]) ? data["columns"].map(label) : Array.from({ length: columnCount }, (_, i) => String(i)),
			values
		};
	} else if (isRecord(data) && Object.values(data).every(isRecord)) {
		const rows = Object.keys(data);
		const columns = [...new Set(Object.values(data).flatMap((r) => Object.keys(r)))];
		result = {
			rows: rows.map(label),
			columns: columns.map(label),
			values: rows.map((r) => columns.map((c) => value(data[r][c], `${r}.${c}`)))
		};
	} else if (isRecord(data) && Object.keys(data).length > 0) {
		const columns = Object.keys(data);
		result = {
			rows: [""],
			columns: columns.map(label),
			values: [columns.map((c) => value(data[c], c))]
		};
	} else if (Array.isArray(data) && data.length > 0 && data.every((row) => isNum(row) || row === null)) result = {
		rows: [""],
		columns: data.map((_, i) => String(i)),
		values: [data.map((v, i) => value(v, `[${i}]`))]
	};
	else if (Array.isArray(data) && data.length > 0 && data.every(Array.isArray)) {
		const values = data.map((row, r) => row.map((v, c) => value(v, `[${r}][${c}]`)));
		const columnCount = Math.max(...values.map((r) => r.length));
		result = {
			rows: values.map((_, i) => String(i)),
			columns: Array.from({ length: columnCount }, (_, i) => String(i)),
			values
		};
	} else if (Array.isArray(data) && data.length > 0 && data.every(isRecord)) {
		const table = toCategoryData(data);
		result = {
			rows: table.labels,
			columns: table.series.map((s) => s.name),
			values: table.labels.map((_, r) => table.series.map((s) => s.values[r]))
		};
	} else return invalid("expected a matrix, a record of records or a table");
	if (result.rows.length === 0 || result.columns.length === 0) invalid("expected at least one cell");
	if (result.rows.length !== result.values.length) invalid("rows must match the number of value rows");
	limit(result.rows.length * result.columns.length, LIMITS.matrixCells);
	return result;
}
/**
* Any JSON value becomes a hierarchy. Objects in d3's `{name, value, children}` convention are read
* as such; other objects and arrays become one child per key or index, and primitives become
* leaves labelled `key: value`. A leaf's size is its number, or 1 for non-numeric leaves.
*/
function toHierarchy(data, rootName = "root") {
	let count = 0;
	const visit = (node, name, depth) => {
		if (++count > LIMITS.hierarchyNodes) throw new VizError("TOO_MANY_ITEMS", `at most ${LIMITS.hierarchyNodes} nodes are supported`);
		if (depth > LIMITS.hierarchyDepth) throw new VizError("TOO_MANY_ITEMS", `at most ${LIMITS.hierarchyDepth} levels are supported`);
		if (isRecord(node) && (Array.isArray(node["children"]) || typeof node["name"] === "string" && isNum(node["value"]) && Object.keys(node).length <= 3)) {
			const children = Array.isArray(node["children"]) ? node["children"].map((c, i) => visit(c, String(i), depth + 1)) : void 0;
			return {
				name: label(node["name"] ?? name),
				value: isNum(node["value"]) ? Math.max(0, node["value"]) : void 0,
				children: children && children.length ? children : void 0
			};
		}
		if (Array.isArray(node) || isRecord(node)) {
			const entries = Array.isArray(node) ? node.map((v, i) => [`[${i}]`, v]) : Object.entries(node);
			return {
				name: label(name),
				value: void 0,
				children: entries.length ? entries.map(([k, v]) => visit(v, k, depth + 1)) : void 0
			};
		}
		return {
			name: label(name === "" ? node : `${name}: ${node === null ? "null" : String(node)}`),
			value: isNum(node) ? Math.max(0, node) : 1,
			children: void 0
		};
	};
	return visit(data, rootName, 0);
}
// src/viz/svg.ts
var entities = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
};
function escape(text) {
	return text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f￾￿]/gu, "").replace(/[&<>"']/gu, (c) => entities[c]);
}
/** Round to two decimals and drop trailing zeros so output is short and deterministic. */
function num(value) {
	if (!Number.isFinite(value)) return "0";
	const rounded = Math.round(value * 100) / 100;
	return Object.is(rounded, -0) ? "0" : String(rounded);
}
function attributes(attrs) {
	let out = "";
	for (const [name, value] of Object.entries(attrs)) {
		if (value === void 0) continue;
		out += ` ${name}="${typeof value === "number" ? num(value) : escape(value)}"`;
	}
	return out;
}
/** An element whose children are already serialized markup. */
function el(name, attrs = {}, ...children) {
	const body = children.join("");
	return body ? `<${name}${attributes(attrs)}>${body}</${name}>` : `<${name}${attributes(attrs)}/>`;
}
/** An element with escaped text content. */
function textEl(name, attrs, content) {
	return `<${name}${attributes(attrs)}>${escape(content)}</${name}>`;
}
function title(content) {
	return content ? textEl("title", {}, content) : "";
}
function svgDocument(o, ...children) {
	const background = o.background ? el("rect", {
		width: o.width,
		height: o.height,
		fill: o.background
	}) : "";
	return el("svg", {
		xmlns: "http://www.w3.org/2000/svg",
		viewBox: `0 0 ${num(o.width)} ${num(o.height)}`,
		width: o.width,
		height: o.height,
		role: "img",
		"aria-label": o.title || void 0,
		"font-family": o.fontFamily,
		"font-size": o.fontSize,
		fill: o.textColor
	}, title(o.title), background, ...children);
}
function translate(x, y) {
	return `translate(${num(x)},${num(y)})`;
}
/**
* Base64 for a UTF-8 string without relying on Buffer or TextEncoder-only helpers, so the same
* code runs in the sandbox worker, browsers and Node.js.
*/
function base64(text) {
	const bytes = new TextEncoder().encode(text);
	const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
	let out = "";
	for (let i = 0; i < bytes.length; i += 3) {
		const a = bytes[i];
		const b = bytes[i + 1];
		const c = bytes[i + 2];
		out += alphabet[a >> 2];
		out += alphabet[(a & 3) << 4 | (b ?? 0) >> 4];
		out += b === void 0 ? "=" : alphabet[(b & 15) << 2 | (c ?? 0) >> 6];
		out += c === void 0 ? "=" : alphabet[c & 63];
	}
	return out;
}
function svgDataUri(svg) {
	return svg ? "data:image/svg+xml;base64," + base64(svg) : "";
}
// src/viz/frame.ts
var AXIS_COLOR = "#888888";
var GRID_COLOR = "#e3e3e3";
function frame(options, extra = {}) {
	const f = options.fontSize;
	const top = (options.title ? f * 2.2 : f) + (extra.top ?? 0);
	const bottom = (options.axes ? f * 2.2 : f * .5) + (options.xLabel ? f * 1.6 : 0) + (extra.bottom ?? 0);
	const left = (options.axes ? f * 4 : f * .5) + (options.yLabel ? f * 1.6 : 0) + (extra.left ?? 0);
	const right = f + (extra.right ?? 0);
	const width = options.width - left - right;
	const height = options.height - top - bottom;
	if (width < 8 || height < 8) throw new VizError("INVALID_OPTIONS", "the chart is too small for its margins");
	return {
		left,
		top,
		width,
		height
	};
}
function heading(options) {
	return options.title ? textEl("text", {
		x: options.width / 2,
		y: options.fontSize * 1.5,
		"text-anchor": "middle",
		"font-size": options.fontSize * 1.3,
		"font-weight": "bold",
		class: "chart-title"
	}, options.title) : "";
}
/** A number formatter honouring `options.format`, falling back to the scale's own tick format. */
function valueFormat(options, fallback) {
	if (options.format) try {
		return format(options.format);
	} catch {
		throw new VizError("INVALID_OPTIONS", "format is not a d3-format specifier");
	}
	return fallback ?? format("~g");
}
function isDiscrete(scale) {
	return "bandwidth" in scale;
}
/** Thin out category labels so they do not overlap. */
function discreteTicks(scale, length, fontSize) {
	const domain = scale.domain();
	const longest = Math.max(1, ...domain.map((d) => d.length));
	const room = Math.max(1, Math.floor(length / Math.max(fontSize * 1.2, longest * fontSize * .6 + 4)));
	const step = Math.ceil(domain.length / room);
	return domain.filter((_, i) => i % step === 0);
}
function position(scale, tick) {
	if (isDiscrete(scale)) return (scale(tick) ?? 0) + scale.bandwidth() / 2;
	return scale(tick);
}
function axis(f, options, a) {
	if (!options.axes) return "";
	const size = options.fontSize;
	const horizontal = a.side === "bottom";
	const length = horizontal ? f.width : f.height;
	const ticks = isDiscrete(a.scale) ? discreteTicks(a.scale, length, size) : a.scale.ticks(Math.max(2, Math.floor(length / (horizontal ? size * 7 : size * 3))));
	const fmt = isDiscrete(a.scale) ? (t) => String(t) : (t) => (a.format ?? a.scale.tickFormat(10))(t);
	const parts = [];
	for (const tick of ticks) {
		const p = position(a.scale, tick);
		if (horizontal) parts.push(el("g", {
			class: "tick",
			transform: translate(p, 0)
		}, a.grid ? el("line", {
			y2: -f.height,
			stroke: GRID_COLOR
		}) : "", el("line", {
			y2: 4,
			stroke: AXIS_COLOR
		}), textEl("text", {
			y: size + 4,
			"text-anchor": "middle"
		}, fmt(tick))));
		else parts.push(el("g", {
			class: "tick",
			transform: translate(0, p)
		}, a.grid ? el("line", {
			x2: f.width,
			stroke: GRID_COLOR
		}) : "", el("line", {
			x2: -4,
			stroke: AXIS_COLOR
		}), textEl("text", {
			x: -6,
			dy: "0.32em",
			"text-anchor": "end"
		}, fmt(tick))));
	}
	const domainLine = horizontal ? el("line", {
		x2: f.width,
		stroke: AXIS_COLOR
	}) : el("line", {
		y2: f.height,
		stroke: AXIS_COLOR
	});
	let caption = "";
	if (a.label) caption = horizontal ? textEl("text", {
		x: f.width / 2,
		y: size * 3.4,
		"text-anchor": "middle",
		class: "axis-label"
	}, a.label) : textEl("text", {
		transform: `rotate(-90) translate(${num(-f.height / 2)},${num(-size * 4.2)})`,
		"text-anchor": "middle",
		class: "axis-label"
	}, a.label);
	return el("g", {
		class: `axis axis-${horizontal ? "x" : "y"}`,
		transform: horizontal ? translate(f.left, f.top + f.height) : translate(f.left, f.top)
	}, domainLine, ...parts, caption);
}
/** A horizontal legend along the top of the plot, wrapping onto more rows when needed. */
function legend(options, entries, y) {
	if (!options.legend || entries.length < 2) return {
		markup: "",
		height: 0
	};
	const size = options.fontSize;
	const items = [];
	let x = size;
	let row = 0;
	for (const { name, color } of entries) {
		const width = size * 1.6 + name.length * size * .6 + size;
		if (x + width > options.width - size && x > size) {
			x = size;
			row++;
		}
		items.push(el("g", { transform: translate(x, y + row * size * 1.5) }, el("rect", {
			width: size,
			height: size,
			rx: 2,
			fill: color
		}), textEl("text", {
			x: size * 1.4,
			y: size * .85
		}, name)));
		x += width;
	}
	return {
		markup: el("g", { class: "legend" }, ...items),
		height: (row + 1) * size * 1.5
	};
}
// src/viz/charts/cartesian.ts
var CURVES = {
	linear: curveLinear,
	monotone: monotoneX,
	step,
	natural,
	cardinal,
	basis
};
function document$1(options, ...children) {
	return svgDocument(options, heading(options), ...children);
}
function legendFor(options, names, colors) {
	const top = options.title ? options.fontSize * 2.4 : options.fontSize * .6;
	return legend(options, names.map((name, i) => ({
		name,
		color: colors[i % colors.length]
	})), top);
}
/** Room under the legend so it never touches the top tick label. */
function legendGap(height, options) {
	return height ? height + options.fontSize * .6 : 0;
}
/** The value domain including zero, widened by explicit min/max and made "nice" by d3. */
function valueDomain(options, lo, hi, includeZero = true) {
	let a = includeZero ? Math.min(0, lo) : lo;
	let b = includeZero ? Math.max(0, hi) : hi;
	if (a === b) {
		a -= 1;
		b += 1;
	}
	const nice = linear().domain([a, b]).nice().domain();
	return [options.min ?? nice[0], options.max ?? nice[1]];
}
function sortCategories(data, order) {
	if (order === "none") return data;
	const totals = data.labels.map((_, i) => data.series.reduce((sum, s) => sum + (Number.isNaN(s.values[i]) ? 0 : s.values[i]), 0));
	const index = data.labels.map((_, i) => i).sort((a, b) => order === "ascending" ? totals[a] - totals[b] : totals[b] - totals[a]);
	return {
		labels: index.map((i) => data.labels[i]),
		series: data.series.map((s) => ({
			name: s.name,
			values: index.map((i) => s.values[i])
		}))
	};
}
function barChart(input, options) {
	const data = sortCategories(toCategoryData(input), options.sort);
	const colors = categoricalColors(options);
	const multi = data.series.length > 1;
	const key = legendFor(options, data.series.map((s) => s.name), colors);
	const horizontal = options.orientation === "horizontal";
	const longest = Math.max(...data.labels.map((l) => l.length));
	const f = frame(options, {
		top: legendGap(key.height, options),
		right: horizontal && options.labels ? options.fontSize * 3 : 0,
		left: horizontal ? Math.max(0, Math.min(options.width / 3, longest * options.fontSize * .6) - options.fontSize * 2) : 0
	});
	const fmt = valueFormat(options);
	const rows = data.labels.map((_, i) => data.series.map((s) => Number.isNaN(s.values[i]) ? 0 : s.values[i]));
	const layers = stack().keys(data.series.map((_, i) => i)).value((row, k) => row[k]).offset(options.stacked ? diverging : none$1)(rows);
	const all = options.stacked ? layers.flatMap((l) => l.flatMap((d) => [d[0], d[1]])) : rows.flat();
	const domain = valueDomain(options, min$1(all), max$1(all));
	const band$1 = band().domain(data.labels.map((_, i) => String(i))).range([0, horizontal ? f.height : f.width]).paddingInner(options.padding).paddingOuter(options.padding / 2);
	const inner = band().domain(data.series.map((_, i) => String(i))).range([0, band$1.bandwidth()]).padding(multi && !options.stacked ? .05 : 0);
	const value = linear().domain(domain).range(horizontal ? [0, f.width] : [f.height, 0]).clamp(true);
	const categoryAxis = band().domain(data.labels).range(band$1.range()).paddingInner(options.padding).paddingOuter(options.padding / 2);
	const marks = [];
	const labels = [];
	data.series.forEach((series, s) => {
		const color = multi ? colors[s % colors.length] : options.color ?? colors[0];
		const rects = data.labels.map((name, i) => {
			const raw = series.values[i];
			if (Number.isNaN(raw)) return "";
			const [lo, hi] = options.stacked ? [layers[s][i][0], layers[s][i][1]] : [Math.min(0, raw), Math.max(0, raw)];
			const offset = band$1(String(i)) + (options.stacked ? 0 : inner(String(s)));
			const thickness = options.stacked ? band$1.bandwidth() : inner.bandwidth();
			const a = value(lo);
			const b = value(hi);
			const tip = `${name}${multi ? " · " + series.name : ""}: ${fmt(raw)}`;
			const geometry = horizontal ? {
				x: Math.min(a, b),
				y: offset,
				width: Math.abs(b - a),
				height: thickness
			} : {
				x: offset,
				y: Math.min(a, b),
				width: thickness,
				height: Math.abs(b - a)
			};
			if (options.labels) {
				const text = fmt(raw);
				const inside = raw < 0 || options.stacked;
				const fill = inside ? "#ffffff" : void 0;
				labels.push(horizontal ? textEl("text", {
					x: raw < 0 ? Math.min(a, b) + 3 : inside ? Math.max(a, b) - 3 : Math.max(a, b) + 3,
					y: offset + thickness / 2,
					dy: "0.32em",
					"text-anchor": raw < 0 ? "start" : inside ? "end" : "start",
					fill
				}, text) : textEl("text", {
					x: offset + thickness / 2,
					y: raw < 0 ? Math.max(a, b) - 3 : inside ? Math.min(a, b) + options.fontSize : Math.min(a, b) - 3,
					"text-anchor": "middle",
					fill
				}, text));
			}
			return el("rect", {
				...geometry,
				fill: color,
				"data-index": i
			}, title(tip));
		});
		marks.push(el("g", {
			class: "series",
			"data-series": series.name
		}, ...rects));
	});
	const zero = value(0);
	const baseline = domain[0] < 0 && domain[1] > 0 ? el("line", horizontal ? {
		x1: zero,
		x2: zero,
		y2: f.height,
		stroke: "#666666"
	} : {
		x2: f.width,
		y1: zero,
		y2: zero,
		stroke: "#666666"
	}) : "";
	const axes = horizontal ? [axis(f, options, {
		side: "bottom",
		scale: value,
		format: options.format ? fmt : void 0,
		grid: options.grid,
		label: options.yLabel
	}), axis(f, options, {
		side: "left",
		scale: categoryAxis,
		label: options.xLabel
	})] : [axis(f, options, {
		side: "bottom",
		scale: categoryAxis,
		label: options.xLabel
	}), axis(f, options, {
		side: "left",
		scale: value,
		format: options.format ? fmt : void 0,
		grid: options.grid,
		label: options.yLabel
	})];
	return document$1(options, key.markup, ...axes, el("g", {
		class: "marks",
		transform: translate(f.left, f.top)
	}, ...marks, baseline, el("g", { class: "labels" }, ...labels)));
}
/** Line and area charts take either numeric points or categories. */
function xySeries(input) {
	if (isPointData(input)) return {
		categories: void 0,
		series: [...group(toPoints(input), (p) => p.group ?? "value")].map(([name, pts]) => ({
			name,
			points: pts.map((p) => [p.x, p.y]).sort((a, b) => a[0] - b[0])
		}))
	};
	const data = toCategoryData(input);
	return {
		categories: data.labels,
		series: data.series.map((s) => ({
			name: s.name,
			points: s.values.map((v, i) => [i, v])
		}))
	};
}
function lineOrArea(input, options, filled) {
	const { series, categories } = xySeries(input);
	const colors = categoricalColors(options);
	const key = legendFor(options, series.map((s) => s.name), colors);
	const f = frame(options, { top: legendGap(key.height, options) });
	const fmt = valueFormat(options);
	const stacked = filled && options.stacked && series.length > 1;
	let tops = series.map((s) => s.points.map(([, y]) => y));
	let bottoms = series.map((s) => s.points.map(() => 0));
	if (stacked) {
		if (categories === void 0) throw new VizError("INVALID_DATA", "stacked areas need categories");
		const rows = categories.map((_, i) => series.map((s) => Number.isNaN(s.points[i][1]) ? 0 : s.points[i][1]));
		const layers = stack().keys(series.map((_, i) => i)).value((row, k) => row[k]).offset(diverging)(rows);
		tops = layers.map((l) => l.map((d) => d[1]));
		bottoms = layers.map((l) => l.map((d) => d[0]));
	}
	const ys = [...tops.flat(), ...filled ? bottoms.flat() : []].filter(Number.isFinite);
	const domain = valueDomain(options, min$1(ys), max$1(ys), filled);
	const y = linear().domain(domain).range([f.height, 0]).clamp(true);
	let xAxisScale;
	let x;
	if (categories) {
		const point = point$4().domain(categories.map((_, i) => String(i))).range([0, f.width]).padding(.3);
		xAxisScale = point$4().domain(categories).range([0, f.width]).padding(.3);
		x = (i) => point(String(i)) ?? 0;
	} else {
		const xs = series.flatMap((s) => s.points.map(([px]) => px));
		const linear$2 = linear().domain(extent(xs)).range([0, f.width]);
		if (linear$2.domain()[0] === linear$2.domain()[1]) linear$2.domain([linear$2.domain()[0] - 1, linear$2.domain()[1] + 1]);
		xAxisScale = linear$2.nice();
		x = linear$2;
	}
	const curve = CURVES[options.curve];
	const marks = series.map((s, si) => {
		const color = series.length > 1 ? colors[si % colors.length] : options.color ?? colors[0];
		const defined = (_, i) => Number.isFinite(s.points[i][1]) && Number.isFinite(s.points[i][0]);
		const pts = s.points.map((p, i) => [
			p[0],
			tops[si][i],
			bottoms[si][i]
		]);
		const path = line$1().defined(defined).curve(curve).x((d) => x(d[0])).y((d) => y(d[1]))(pts) ?? "";
		const fill = filled ? el("path", {
			d: area$1().defined(defined).curve(curve).x((d) => x(d[0])).y0((d) => y(d[2])).y1((d) => y(d[1]))(pts) ?? "",
			fill: color,
			"fill-opacity": stacked ? .85 : .3
		}) : "";
		const markers = options.points && options.radius > 0 ? s.points.map((p, i) => defined(p, i) ? el("circle", {
			cx: x(p[0]),
			cy: y(tops[si][i]),
			r: options.radius,
			fill: color
		}, title(`${categories ? categories[p[0]] : fmt(p[0])}${series.length > 1 ? " · " + s.name : ""}: ${fmt(p[1])}`)) : "") : [];
		const labels = options.labels ? s.points.map((p, i) => defined(p, i) ? textEl("text", {
			x: x(p[0]),
			y: y(tops[si][i]) - options.radius - 3,
			"text-anchor": "middle"
		}, fmt(p[1])) : "") : [];
		return el("g", {
			class: "series",
			"data-series": s.name
		}, fill, el("path", {
			d: path,
			fill: "none",
			stroke: color,
			"stroke-width": 2,
			"stroke-linejoin": "round"
		}), ...markers, ...labels);
	});
	return document$1(options, key.markup, axis(f, options, {
		side: "bottom",
		scale: xAxisScale,
		label: options.xLabel
	}), axis(f, options, {
		side: "left",
		scale: y,
		format: options.format ? fmt : void 0,
		grid: options.grid,
		label: options.yLabel
	}), el("g", {
		class: "marks",
		transform: translate(f.left, f.top)
	}, ...marks));
}
var lineChart = (input, options) => lineOrArea(input, options, false);
var areaChart = (input, options) => lineOrArea(input, options, true);
function scatterChart(input, options) {
	const points = toPoints(input).filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
	const colors = categoricalColors(options);
	const groups = [...new Set(points.map((p) => p.group ?? ""))];
	const key = legendFor(options, groups.filter((g) => g !== ""), colors);
	const f = frame(options, { top: legendGap(key.height, options) });
	const fmt = valueFormat(options);
	const xd = extent(points, (p) => p.x);
	const yd = extent(points, (p) => p.y);
	const sizes = points.map((p) => p.size).filter((s) => s !== void 0 && Number.isFinite(s));
	const r = sqrt$1().domain([0, max$1(sizes) ?? 1]).range([Math.max(1, options.radius / 2), Math.max(2, options.radius * 4)]);
	const inset = Math.min(f.width / 4, f.height / 4, sizes.length ? r.range()[1] : options.radius) + 1;
	const x = linear().domain(xd[0] === xd[1] ? [xd[0] - 1, xd[1] + 1] : xd).nice().range([inset, f.width - inset]);
	const y = linear().domain(valueDomain(options, yd[0], yd[1], false)).range([f.height - inset, inset]).clamp(true);
	const dots = points.map((p, i) => {
		const color = p.group ? colors[groups.filter((g) => g !== "").indexOf(p.group) % colors.length] : options.color ?? colors[0];
		return el("circle", {
			cx: x(p.x),
			cy: y(p.y),
			r: p.size === void 0 || !Number.isFinite(p.size) ? options.radius : r(Math.max(0, p.size)),
			fill: color,
			"fill-opacity": .75,
			"data-index": i
		}, title(`${p.label ? p.label + " " : ""}(${fmt(p.x)}, ${fmt(p.y)})${p.size === void 0 ? "" : " size " + fmt(p.size)}${p.group ? " · " + p.group : ""}`));
	});
	const labels = options.labels ? points.map((p) => p.label ? textEl("text", {
		x: x(p.x) + options.radius + 2,
		y: y(p.y),
		dy: "0.32em"
	}, p.label) : "") : [];
	return document$1(options, key.markup, axis(f, options, {
		side: "bottom",
		scale: x,
		format: options.format ? fmt : void 0,
		grid: false,
		label: options.xLabel
	}), axis(f, options, {
		side: "left",
		scale: y,
		format: options.format ? fmt : void 0,
		grid: options.grid,
		label: options.yLabel
	}), el("g", {
		class: "marks",
		transform: translate(f.left, f.top)
	}, ...dots, ...labels));
}
function histogramChart(input, options) {
	const values = toNumbers(input);
	const f = frame(options);
	const fmt = valueFormat(options);
	const [lo, hi] = extent(values);
	const x = linear().domain(lo === hi ? [lo - .5, hi + .5] : [options.min ?? lo, options.max ?? hi]).nice(options.bins).range([0, f.width]);
	const bins = bin().domain(x.domain()).thresholds(x.ticks(options.bins))(values);
	const y = linear().domain([0, max$1(bins, (b) => b.length) ?? 1]).nice().range([f.height, 0]);
	const color = options.color ?? categoricalColors(options)[0];
	const rects = bins.map((b, i) => {
		const x0 = x(b.x0);
		const x1 = x(b.x1);
		const last = i === bins.length - 1;
		return el("rect", {
			x: x0 + .5,
			y: y(b.length),
			width: Math.max(0, x1 - x0 - 1),
			height: f.height - y(b.length),
			fill: color,
			"data-index": i
		}, title(`[${fmt(b.x0)}, ${fmt(b.x1)}${last ? "]" : ")"}: ${b.length}`));
	});
	const labels = options.labels ? bins.map((b) => b.length ? textEl("text", {
		x: (x(b.x0) + x(b.x1)) / 2,
		y: y(b.length) - 3,
		"text-anchor": "middle"
	}, String(b.length)) : "") : [];
	return document$1(options, axis(f, options, {
		side: "bottom",
		scale: x,
		format: options.format ? fmt : void 0,
		label: options.xLabel
	}), axis(f, options, {
		side: "left",
		scale: y,
		grid: options.grid,
		label: options.yLabel || ""
	}), el("g", {
		class: "marks",
		transform: translate(f.left, f.top)
	}, ...rects, ...labels));
}
// src/viz/charts/heatmap.ts
/** Pick black or white text for legibility on a d3 colour string such as "rgb(1, 2, 3)". */
function contrastText(color) {
	const rgb = /rgb\((\d+),\s*(\d+),\s*(\d+)\)/u.exec(color);
	const hex = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/iu.exec(color);
	if (!rgb && !hex) return "#000000";
	const [r, g, b] = rgb ? rgb.slice(1, 4).map(Number) : hex.slice(1, 4).map((v) => parseInt(v, 16));
	return .299 * r + .587 * g + .114 * b > 150 ? "#000000" : "#ffffff";
}
function heatmapChart(input, options) {
	const m = toMatrix(input);
	const longest = Math.max(...m.rows.map((r) => r.length));
	const legendHeight = options.legend ? options.fontSize * 2.6 : 0;
	const f = frame(options, {
		left: Math.min(options.width / 3, longest * options.fontSize * .6) - options.fontSize * 2,
		bottom: legendHeight
	});
	const fmt = valueFormat(options);
	const values = m.values.flat().filter(Number.isFinite);
	const [lo, hi] = extent(values);
	const domain = [options.min ?? lo, options.max ?? (hi === lo ? lo + 1 : hi)];
	const color = sequential(sequentialInterpolator(options)).domain(domain).clamp(true);
	const x = band().domain(m.columns.map((_, i) => String(i))).range([0, f.width]).padding(.04);
	const y = band().domain(m.rows.map((_, i) => String(i))).range([0, f.height]).padding(.04);
	const xAxis = band().domain(m.columns).range([0, f.width]).padding(.04);
	const yAxis = band().domain(m.rows).range([0, f.height]).padding(.04);
	const showLabels = options.labels && x.bandwidth() > options.fontSize * 2 && y.bandwidth() > options.fontSize * 1.2;
	const cells = m.values.flatMap((row, r) => row.map((v, c) => {
		if (c >= m.columns.length) return "";
		const fill = Number.isFinite(v) ? color(v) : "#f2f2f2";
		return el("rect", {
			x: x(String(c)),
			y: y(String(r)),
			width: x.bandwidth(),
			height: y.bandwidth(),
			fill,
			"data-row": r,
			"data-column": c
		}, title(`${m.rows[r]} × ${m.columns[c]}: ${Number.isFinite(v) ? fmt(v) : "null"}`)) + (showLabels && Number.isFinite(v) ? textEl("text", {
			x: x(String(c)) + x.bandwidth() / 2,
			y: y(String(r)) + y.bandwidth() / 2,
			dy: "0.32em",
			"text-anchor": "middle",
			fill: contrastText(fill)
		}, fmt(v)) : "");
	}));
	let colorKey = "";
	if (options.legend) {
		const id = "hm" + hash(JSON.stringify([
			domain,
			options.scheme,
			m.rows.length,
			m.columns.length,
			values.length
		]));
		const stops = Array.from({ length: 11 }, (_, i) => el("stop", {
			offset: `${i * 10}%`,
			"stop-color": color(domain[0] + (domain[1] - domain[0]) * i / 10)
		}));
		const w = Math.min(f.width, 200);
		const top = options.height - options.fontSize * 2.4;
		colorKey = el("g", {
			class: "color-legend",
			transform: translate(f.left, top)
		}, el("defs", {}, el("linearGradient", { id }, ...stops)), el("rect", {
			width: w,
			height: options.fontSize * .8,
			fill: `url(#${id})`
		}), textEl("text", { y: options.fontSize * 1.9 }, fmt(domain[0])), textEl("text", {
			x: w,
			y: options.fontSize * 1.9,
			"text-anchor": "end"
		}, fmt(domain[1])));
	}
	const topAxis = axis({ ...f }, {
		...options,
		grid: false
	}, {
		side: "bottom",
		scale: xAxis,
		label: options.xLabel
	});
	return svgDocument(options, heading(options), topAxis, axis(f, {
		...options,
		grid: false
	}, {
		side: "left",
		scale: yAxis,
		label: options.yLabel
	}), el("g", {
		class: "marks",
		transform: translate(f.left, f.top)
	}, ...cells), colorKey);
}
/** FNV-1a, enough to separate gradient ids. */
function hash(text) {
	let h = 2166136261;
	for (let i = 0; i < text.length; i++) {
		h ^= text.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return (h >>> 0).toString(36);
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/hierarchy/count.js
function count(node) {
	var sum = 0, children = node.children, i = children && children.length;
	if (!i) sum = 1;
	else while (--i >= 0) sum += children[i].value;
	node.value = sum;
}
function count_default() {
	return this.eachAfter(count);
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/hierarchy/each.js
function each_default(callback, that) {
	let index = -1;
	for (const node of this) callback.call(that, node, ++index, this);
	return this;
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/hierarchy/eachBefore.js
function eachBefore_default(callback, that) {
	var node = this, nodes = [node], children, i, index = -1;
	while (node = nodes.pop()) {
		callback.call(that, node, ++index, this);
		if (children = node.children) for (i = children.length - 1; i >= 0; --i) nodes.push(children[i]);
	}
	return this;
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/hierarchy/eachAfter.js
function eachAfter_default(callback, that) {
	var node = this, nodes = [node], next = [], children, i, n, index = -1;
	while (node = nodes.pop()) {
		next.push(node);
		if (children = node.children) for (i = 0, n = children.length; i < n; ++i) nodes.push(children[i]);
	}
	while (node = next.pop()) callback.call(that, node, ++index, this);
	return this;
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/hierarchy/find.js
function find_default(callback, that) {
	let index = -1;
	for (const node of this) if (callback.call(that, node, ++index, this)) return node;
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/hierarchy/sum.js
function sum_default(value) {
	return this.eachAfter(function(node) {
		var sum = +value(node.data) || 0, children = node.children, i = children && children.length;
		while (--i >= 0) sum += children[i].value;
		node.value = sum;
	});
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/hierarchy/sort.js
function sort_default(compare) {
	return this.eachBefore(function(node) {
		if (node.children) node.children.sort(compare);
	});
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/hierarchy/path.js
function path_default(end) {
	var start = this, ancestor = leastCommonAncestor(start, end), nodes = [start];
	while (start !== ancestor) {
		start = start.parent;
		nodes.push(start);
	}
	var k = nodes.length;
	while (end !== ancestor) {
		nodes.splice(k, 0, end);
		end = end.parent;
	}
	return nodes;
}
function leastCommonAncestor(a, b) {
	if (a === b) return a;
	var aNodes = a.ancestors(), bNodes = b.ancestors(), c = null;
	a = aNodes.pop();
	b = bNodes.pop();
	while (a === b) {
		c = a;
		a = aNodes.pop();
		b = bNodes.pop();
	}
	return c;
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/hierarchy/ancestors.js
function ancestors_default() {
	var node = this, nodes = [node];
	while (node = node.parent) nodes.push(node);
	return nodes;
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/hierarchy/descendants.js
function descendants_default() {
	return Array.from(this);
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/hierarchy/leaves.js
function leaves_default() {
	var leaves = [];
	this.eachBefore(function(node) {
		if (!node.children) leaves.push(node);
	});
	return leaves;
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/hierarchy/links.js
function links_default() {
	var root = this, links = [];
	root.each(function(node) {
		if (node !== root) links.push({
			source: node.parent,
			target: node
		});
	});
	return links;
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/hierarchy/iterator.js
function* iterator_default() {
	var node = this, current, next = [node], children, i, n;
	do {
		current = next.reverse(), next = [];
		while (node = current.pop()) {
			yield node;
			if (children = node.children) for (i = 0, n = children.length; i < n; ++i) next.push(children[i]);
		}
	} while (next.length);
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/hierarchy/index.js
function hierarchy(data, children) {
	if (data instanceof Map) {
		data = [void 0, data];
		if (children === void 0) children = mapChildren;
	} else if (children === void 0) children = objectChildren;
	var root = new Node$1(data), node, nodes = [root], child, childs, i, n;
	while (node = nodes.pop()) if ((childs = children(node.data)) && (n = (childs = Array.from(childs)).length)) {
		node.children = childs;
		for (i = n - 1; i >= 0; --i) {
			nodes.push(child = childs[i] = new Node$1(childs[i]));
			child.parent = node;
			child.depth = node.depth + 1;
		}
	}
	return root.eachBefore(computeHeight);
}
function node_copy() {
	return hierarchy(this).eachBefore(copyData);
}
function objectChildren(d) {
	return d.children;
}
function mapChildren(d) {
	return Array.isArray(d) ? d[1] : null;
}
function copyData(node) {
	if (node.data.value !== void 0) node.value = node.data.value;
	node.data = node.data.data;
}
function computeHeight(node) {
	var height = 0;
	do
		node.height = height;
	while ((node = node.parent) && node.height < ++height);
}
function Node$1(data) {
	this.data = data;
	this.depth = this.height = 0;
	this.parent = null;
}
Node$1.prototype = hierarchy.prototype = {
	constructor: Node$1,
	count: count_default,
	each: each_default,
	eachAfter: eachAfter_default,
	eachBefore: eachBefore_default,
	find: find_default,
	sum: sum_default,
	sort: sort_default,
	path: path_default,
	ancestors: ancestors_default,
	descendants: descendants_default,
	leaves: leaves_default,
	links: links_default,
	copy: node_copy,
	[Symbol.iterator]: iterator_default
};
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/accessors.js
function optional(f) {
	return f == null ? null : required(f);
}
function required(f) {
	if (typeof f !== "function") throw new Error();
	return f;
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/constant.js
function constantZero() {
	return 0;
}
function constant_default(x) {
	return function() {
		return x;
	};
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/lcg.js
var a = 1664525;
var c = 1013904223;
var m = 4294967296;
function lcg_default() {
	let s = 1;
	return () => (s = (a * s + c) % m) / m;
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/array.js
function array_default(x) {
	return typeof x === "object" && "length" in x ? x : Array.from(x);
}
function shuffle(array, random) {
	let m = array.length, t, i;
	while (m) {
		i = random() * m-- | 0;
		t = array[m];
		array[m] = array[i];
		array[i] = t;
	}
	return array;
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/pack/enclose.js
function packEncloseRandom(circles, random) {
	var i = 0, n = (circles = shuffle(Array.from(circles), random)).length, B = [], p, e;
	while (i < n) {
		p = circles[i];
		if (e && enclosesWeak(e, p)) ++i;
		else e = encloseBasis(B = extendBasis(B, p)), i = 0;
	}
	return e;
}
function extendBasis(B, p) {
	var i, j;
	if (enclosesWeakAll(p, B)) return [p];
	for (i = 0; i < B.length; ++i) if (enclosesNot(p, B[i]) && enclosesWeakAll(encloseBasis2(B[i], p), B)) return [B[i], p];
	for (i = 0; i < B.length - 1; ++i) for (j = i + 1; j < B.length; ++j) if (enclosesNot(encloseBasis2(B[i], B[j]), p) && enclosesNot(encloseBasis2(B[i], p), B[j]) && enclosesNot(encloseBasis2(B[j], p), B[i]) && enclosesWeakAll(encloseBasis3(B[i], B[j], p), B)) return [
		B[i],
		B[j],
		p
	];
	throw new Error();
}
function enclosesNot(a, b) {
	var dr = a.r - b.r, dx = b.x - a.x, dy = b.y - a.y;
	return dr < 0 || dr * dr < dx * dx + dy * dy;
}
function enclosesWeak(a, b) {
	var dr = a.r - b.r + Math.max(a.r, b.r, 1) * 1e-9, dx = b.x - a.x, dy = b.y - a.y;
	return dr > 0 && dr * dr > dx * dx + dy * dy;
}
function enclosesWeakAll(a, B) {
	for (var i = 0; i < B.length; ++i) if (!enclosesWeak(a, B[i])) return false;
	return true;
}
function encloseBasis(B) {
	switch (B.length) {
		case 1: return encloseBasis1(B[0]);
		case 2: return encloseBasis2(B[0], B[1]);
		case 3: return encloseBasis3(B[0], B[1], B[2]);
	}
}
function encloseBasis1(a) {
	return {
		x: a.x,
		y: a.y,
		r: a.r
	};
}
function encloseBasis2(a, b) {
	var x1 = a.x, y1 = a.y, r1 = a.r, x2 = b.x, y2 = b.y, r2 = b.r, x21 = x2 - x1, y21 = y2 - y1, r21 = r2 - r1, l = Math.sqrt(x21 * x21 + y21 * y21);
	return {
		x: (x1 + x2 + x21 / l * r21) / 2,
		y: (y1 + y2 + y21 / l * r21) / 2,
		r: (l + r1 + r2) / 2
	};
}
function encloseBasis3(a, b, c) {
	var x1 = a.x, y1 = a.y, r1 = a.r, x2 = b.x, y2 = b.y, r2 = b.r, x3 = c.x, y3 = c.y, r3 = c.r, a2 = x1 - x2, a3 = x1 - x3, b2 = y1 - y2, b3 = y1 - y3, c2 = r2 - r1, c3 = r3 - r1, d1 = x1 * x1 + y1 * y1 - r1 * r1, d2 = d1 - x2 * x2 - y2 * y2 + r2 * r2, d3 = d1 - x3 * x3 - y3 * y3 + r3 * r3, ab = a3 * b2 - a2 * b3, xa = (b2 * d3 - b3 * d2) / (ab * 2) - x1, xb = (b3 * c2 - b2 * c3) / ab, ya = (a3 * d2 - a2 * d3) / (ab * 2) - y1, yb = (a2 * c3 - a3 * c2) / ab, A = xb * xb + yb * yb - 1, B = 2 * (r1 + xa * xb + ya * yb), C = xa * xa + ya * ya - r1 * r1, r = -(Math.abs(A) > 1e-6 ? (B + Math.sqrt(B * B - 4 * A * C)) / (2 * A) : C / B);
	return {
		x: x1 + xa + xb * r,
		y: y1 + ya + yb * r,
		r
	};
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/pack/siblings.js
function place(b, a, c) {
	var dx = b.x - a.x, x, a2, dy = b.y - a.y, y, b2, d2 = dx * dx + dy * dy;
	if (d2) {
		a2 = a.r + c.r, a2 *= a2;
		b2 = b.r + c.r, b2 *= b2;
		if (a2 > b2) {
			x = (d2 + b2 - a2) / (2 * d2);
			y = Math.sqrt(Math.max(0, b2 / d2 - x * x));
			c.x = b.x - x * dx - y * dy;
			c.y = b.y - x * dy + y * dx;
		} else {
			x = (d2 + a2 - b2) / (2 * d2);
			y = Math.sqrt(Math.max(0, a2 / d2 - x * x));
			c.x = a.x + x * dx - y * dy;
			c.y = a.y + x * dy + y * dx;
		}
	} else {
		c.x = a.x + c.r;
		c.y = a.y;
	}
}
function intersects(a, b) {
	var dr = a.r + b.r - 1e-6, dx = b.x - a.x, dy = b.y - a.y;
	return dr > 0 && dr * dr > dx * dx + dy * dy;
}
function score(node) {
	var a = node._, b = node.next._, ab = a.r + b.r, dx = (a.x * b.r + b.x * a.r) / ab, dy = (a.y * b.r + b.y * a.r) / ab;
	return dx * dx + dy * dy;
}
function Node(circle) {
	this._ = circle;
	this.next = null;
	this.previous = null;
}
function packSiblingsRandom(circles, random) {
	if (!(n = (circles = array_default(circles)).length)) return 0;
	var a = circles[0], b, c, n, aa, ca, i, j, k, sj, sk;
	a.x = 0, a.y = 0;
	if (!(n > 1)) return a.r;
	b = circles[1], a.x = -b.r, b.x = a.r, b.y = 0;
	if (!(n > 2)) return a.r + b.r;
	place(b, a, c = circles[2]);
	a = new Node(a), b = new Node(b), c = new Node(c);
	a.next = c.previous = b;
	b.next = a.previous = c;
	c.next = b.previous = a;
	pack: for (i = 3; i < n; ++i) {
		place(a._, b._, c = circles[i]), c = new Node(c);
		j = b.next, k = a.previous, sj = b._.r, sk = a._.r;
		do
			if (sj <= sk) {
				if (intersects(j._, c._)) {
					b = j, a.next = b, b.previous = a, --i;
					continue pack;
				}
				sj += j._.r, j = j.next;
			} else {
				if (intersects(k._, c._)) {
					a = k, a.next = b, b.previous = a, --i;
					continue pack;
				}
				sk += k._.r, k = k.previous;
			}
		while (j !== k.next);
		c.previous = a, c.next = b, a.next = b.previous = b = c;
		aa = score(a);
		while ((c = c.next) !== b) if ((ca = score(c)) < aa) a = c, aa = ca;
		b = a.next;
	}
	a = [b._], c = b;
	while ((c = c.next) !== b) a.push(c._);
	c = packEncloseRandom(a, random);
	for (i = 0; i < n; ++i) a = circles[i], a.x -= c.x, a.y -= c.y;
	return c.r;
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/pack/index.js
function defaultRadius(d) {
	return Math.sqrt(d.value);
}
function pack_default() {
	var radius = null, dx = 1, dy = 1, padding = constantZero;
	function pack(root) {
		const random = lcg_default();
		root.x = dx / 2, root.y = dy / 2;
		if (radius) root.eachBefore(radiusLeaf(radius)).eachAfter(packChildrenRandom(padding, .5, random)).eachBefore(translateChild(1));
		else root.eachBefore(radiusLeaf(defaultRadius)).eachAfter(packChildrenRandom(constantZero, 1, random)).eachAfter(packChildrenRandom(padding, root.r / Math.min(dx, dy), random)).eachBefore(translateChild(Math.min(dx, dy) / (2 * root.r)));
		return root;
	}
	pack.radius = function(x) {
		return arguments.length ? (radius = optional(x), pack) : radius;
	};
	pack.size = function(x) {
		return arguments.length ? (dx = +x[0], dy = +x[1], pack) : [dx, dy];
	};
	pack.padding = function(x) {
		return arguments.length ? (padding = typeof x === "function" ? x : constant_default(+x), pack) : padding;
	};
	return pack;
}
function radiusLeaf(radius) {
	return function(node) {
		if (!node.children) node.r = Math.max(0, +radius(node) || 0);
	};
}
function packChildrenRandom(padding, k, random) {
	return function(node) {
		if (children = node.children) {
			var children, i, n = children.length, r = padding(node) * k || 0, e;
			if (r) for (i = 0; i < n; ++i) children[i].r += r;
			e = packSiblingsRandom(children, random);
			if (r) for (i = 0; i < n; ++i) children[i].r -= r;
			node.r = e + r;
		}
	};
}
function translateChild(k) {
	return function(node) {
		var parent = node.parent;
		node.r *= k;
		if (parent) {
			node.x = parent.x + k * node.x;
			node.y = parent.y + k * node.y;
		}
	};
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/treemap/round.js
function round_default(node) {
	node.x0 = Math.round(node.x0);
	node.y0 = Math.round(node.y0);
	node.x1 = Math.round(node.x1);
	node.y1 = Math.round(node.y1);
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/treemap/dice.js
function dice_default(parent, x0, y0, x1, y1) {
	var nodes = parent.children, node, i = -1, n = nodes.length, k = parent.value && (x1 - x0) / parent.value;
	while (++i < n) {
		node = nodes[i], node.y0 = y0, node.y1 = y1;
		node.x0 = x0, node.x1 = x0 += node.value * k;
	}
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/partition.js
function partition_default() {
	var dx = 1, dy = 1, padding = 0, round = false;
	function partition(root) {
		var n = root.height + 1;
		root.x0 = root.y0 = padding;
		root.x1 = dx;
		root.y1 = dy / n;
		root.eachBefore(positionNode(dy, n));
		if (round) root.eachBefore(round_default);
		return root;
	}
	function positionNode(dy, n) {
		return function(node) {
			if (node.children) dice_default(node, node.x0, dy * (node.depth + 1) / n, node.x1, dy * (node.depth + 2) / n);
			var x0 = node.x0, y0 = node.y0, x1 = node.x1 - padding, y1 = node.y1 - padding;
			if (x1 < x0) x0 = x1 = (x0 + x1) / 2;
			if (y1 < y0) y0 = y1 = (y0 + y1) / 2;
			node.x0 = x0;
			node.y0 = y0;
			node.x1 = x1;
			node.y1 = y1;
		};
	}
	partition.round = function(x) {
		return arguments.length ? (round = !!x, partition) : round;
	};
	partition.size = function(x) {
		return arguments.length ? (dx = +x[0], dy = +x[1], partition) : [dx, dy];
	};
	partition.padding = function(x) {
		return arguments.length ? (padding = +x, partition) : padding;
	};
	return partition;
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/tree.js
function defaultSeparation(a, b) {
	return a.parent === b.parent ? 1 : 2;
}
function nextLeft(v) {
	var children = v.children;
	return children ? children[0] : v.t;
}
function nextRight(v) {
	var children = v.children;
	return children ? children[children.length - 1] : v.t;
}
function moveSubtree(wm, wp, shift) {
	var change = shift / (wp.i - wm.i);
	wp.c -= change;
	wp.s += shift;
	wm.c += change;
	wp.z += shift;
	wp.m += shift;
}
function executeShifts(v) {
	var shift = 0, change = 0, children = v.children, i = children.length, w;
	while (--i >= 0) {
		w = children[i];
		w.z += shift;
		w.m += shift;
		shift += w.s + (change += w.c);
	}
}
function nextAncestor(vim, v, ancestor) {
	return vim.a.parent === v.parent ? vim.a : ancestor;
}
function TreeNode(node, i) {
	this._ = node;
	this.parent = null;
	this.children = null;
	this.A = null;
	this.a = this;
	this.z = 0;
	this.m = 0;
	this.c = 0;
	this.s = 0;
	this.t = null;
	this.i = i;
}
TreeNode.prototype = Object.create(Node$1.prototype);
function treeRoot(root) {
	var tree = new TreeNode(root, 0), node, nodes = [tree], child, children, i, n;
	while (node = nodes.pop()) if (children = node._.children) {
		node.children = new Array(n = children.length);
		for (i = n - 1; i >= 0; --i) {
			nodes.push(child = node.children[i] = new TreeNode(children[i], i));
			child.parent = node;
		}
	}
	(tree.parent = new TreeNode(null, 0)).children = [tree];
	return tree;
}
function tree_default() {
	var separation = defaultSeparation, dx = 1, dy = 1, nodeSize = null;
	function tree(root) {
		var t = treeRoot(root);
		t.eachAfter(firstWalk), t.parent.m = -t.z;
		t.eachBefore(secondWalk);
		if (nodeSize) root.eachBefore(sizeNode);
		else {
			var left = root, right = root, bottom = root;
			root.eachBefore(function(node) {
				if (node.x < left.x) left = node;
				if (node.x > right.x) right = node;
				if (node.depth > bottom.depth) bottom = node;
			});
			var s = left === right ? 1 : separation(left, right) / 2, tx = s - left.x, kx = dx / (right.x + s + tx), ky = dy / (bottom.depth || 1);
			root.eachBefore(function(node) {
				node.x = (node.x + tx) * kx;
				node.y = node.depth * ky;
			});
		}
		return root;
	}
	function firstWalk(v) {
		var children = v.children, siblings = v.parent.children, w = v.i ? siblings[v.i - 1] : null;
		if (children) {
			executeShifts(v);
			var midpoint = (children[0].z + children[children.length - 1].z) / 2;
			if (w) {
				v.z = w.z + separation(v._, w._);
				v.m = v.z - midpoint;
			} else v.z = midpoint;
		} else if (w) v.z = w.z + separation(v._, w._);
		v.parent.A = apportion(v, w, v.parent.A || siblings[0]);
	}
	function secondWalk(v) {
		v._.x = v.z + v.parent.m;
		v.m += v.parent.m;
	}
	function apportion(v, w, ancestor) {
		if (w) {
			var vip = v, vop = v, vim = w, vom = vip.parent.children[0], sip = vip.m, sop = vop.m, sim = vim.m, som = vom.m, shift;
			while (vim = nextRight(vim), vip = nextLeft(vip), vim && vip) {
				vom = nextLeft(vom);
				vop = nextRight(vop);
				vop.a = v;
				shift = vim.z + sim - vip.z - sip + separation(vim._, vip._);
				if (shift > 0) {
					moveSubtree(nextAncestor(vim, v, ancestor), v, shift);
					sip += shift;
					sop += shift;
				}
				sim += vim.m;
				sip += vip.m;
				som += vom.m;
				sop += vop.m;
			}
			if (vim && !nextRight(vop)) {
				vop.t = vim;
				vop.m += sim - sop;
			}
			if (vip && !nextLeft(vom)) {
				vom.t = vip;
				vom.m += sip - som;
				ancestor = v;
			}
		}
		return ancestor;
	}
	function sizeNode(node) {
		node.x *= dx;
		node.y = node.depth * dy;
	}
	tree.separation = function(x) {
		return arguments.length ? (separation = x, tree) : separation;
	};
	tree.size = function(x) {
		return arguments.length ? (nodeSize = false, dx = +x[0], dy = +x[1], tree) : nodeSize ? null : [dx, dy];
	};
	tree.nodeSize = function(x) {
		return arguments.length ? (nodeSize = true, dx = +x[0], dy = +x[1], tree) : nodeSize ? [dx, dy] : null;
	};
	return tree;
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/treemap/slice.js
function slice_default(parent, x0, y0, x1, y1) {
	var nodes = parent.children, node, i = -1, n = nodes.length, k = parent.value && (y1 - y0) / parent.value;
	while (++i < n) {
		node = nodes[i], node.x0 = x0, node.x1 = x1;
		node.y0 = y0, node.y1 = y0 += node.value * k;
	}
}
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/treemap/squarify.js
var phi = (1 + Math.sqrt(5)) / 2;
function squarifyRatio(ratio, parent, x0, y0, x1, y1) {
	var rows = [], nodes = parent.children, row, nodeValue, i0 = 0, i1 = 0, n = nodes.length, dx, dy, value = parent.value, sumValue, minValue, maxValue, newRatio, minRatio, alpha, beta;
	while (i0 < n) {
		dx = x1 - x0, dy = y1 - y0;
		do
			sumValue = nodes[i1++].value;
		while (!sumValue && i1 < n);
		minValue = maxValue = sumValue;
		alpha = Math.max(dy / dx, dx / dy) / (value * ratio);
		beta = sumValue * sumValue * alpha;
		minRatio = Math.max(maxValue / beta, beta / minValue);
		for (; i1 < n; ++i1) {
			sumValue += nodeValue = nodes[i1].value;
			if (nodeValue < minValue) minValue = nodeValue;
			if (nodeValue > maxValue) maxValue = nodeValue;
			beta = sumValue * sumValue * alpha;
			newRatio = Math.max(maxValue / beta, beta / minValue);
			if (newRatio > minRatio) {
				sumValue -= nodeValue;
				break;
			}
			minRatio = newRatio;
		}
		rows.push(row = {
			value: sumValue,
			dice: dx < dy,
			children: nodes.slice(i0, i1)
		});
		if (row.dice) dice_default(row, x0, y0, x1, value ? y0 += dy * sumValue / value : y1);
		else slice_default(row, x0, y0, value ? x0 += dx * sumValue / value : x1, y1);
		value -= sumValue, i0 = i1;
	}
	return rows;
}
var squarify_default = (function custom(ratio) {
	function squarify(parent, x0, y0, x1, y1) {
		squarifyRatio(ratio, parent, x0, y0, x1, y1);
	}
	squarify.ratio = function(x) {
		return custom((x = +x) > 1 ? x : 1);
	};
	return squarify;
})(phi);
// node_modules/.pnpm/d3-hierarchy@3.1.2/node_modules/d3-hierarchy/src/treemap/index.js
function treemap_default() {
	var tile = squarify_default, round = false, dx = 1, dy = 1, paddingStack = [0], paddingInner = constantZero, paddingTop = constantZero, paddingRight = constantZero, paddingBottom = constantZero, paddingLeft = constantZero;
	function treemap(root) {
		root.x0 = root.y0 = 0;
		root.x1 = dx;
		root.y1 = dy;
		root.eachBefore(positionNode);
		paddingStack = [0];
		if (round) root.eachBefore(round_default);
		return root;
	}
	function positionNode(node) {
		var p = paddingStack[node.depth], x0 = node.x0 + p, y0 = node.y0 + p, x1 = node.x1 - p, y1 = node.y1 - p;
		if (x1 < x0) x0 = x1 = (x0 + x1) / 2;
		if (y1 < y0) y0 = y1 = (y0 + y1) / 2;
		node.x0 = x0;
		node.y0 = y0;
		node.x1 = x1;
		node.y1 = y1;
		if (node.children) {
			p = paddingStack[node.depth + 1] = paddingInner(node) / 2;
			x0 += paddingLeft(node) - p;
			y0 += paddingTop(node) - p;
			x1 -= paddingRight(node) - p;
			y1 -= paddingBottom(node) - p;
			if (x1 < x0) x0 = x1 = (x0 + x1) / 2;
			if (y1 < y0) y0 = y1 = (y0 + y1) / 2;
			tile(node, x0, y0, x1, y1);
		}
	}
	treemap.round = function(x) {
		return arguments.length ? (round = !!x, treemap) : round;
	};
	treemap.size = function(x) {
		return arguments.length ? (dx = +x[0], dy = +x[1], treemap) : [dx, dy];
	};
	treemap.tile = function(x) {
		return arguments.length ? (tile = required(x), treemap) : tile;
	};
	treemap.padding = function(x) {
		return arguments.length ? treemap.paddingInner(x).paddingOuter(x) : treemap.paddingInner();
	};
	treemap.paddingInner = function(x) {
		return arguments.length ? (paddingInner = typeof x === "function" ? x : constant_default(+x), treemap) : paddingInner;
	};
	treemap.paddingOuter = function(x) {
		return arguments.length ? treemap.paddingTop(x).paddingRight(x).paddingBottom(x).paddingLeft(x) : treemap.paddingTop();
	};
	treemap.paddingTop = function(x) {
		return arguments.length ? (paddingTop = typeof x === "function" ? x : constant_default(+x), treemap) : paddingTop;
	};
	treemap.paddingRight = function(x) {
		return arguments.length ? (paddingRight = typeof x === "function" ? x : constant_default(+x), treemap) : paddingRight;
	};
	treemap.paddingBottom = function(x) {
		return arguments.length ? (paddingBottom = typeof x === "function" ? x : constant_default(+x), treemap) : paddingBottom;
	};
	treemap.paddingLeft = function(x) {
		return arguments.length ? (paddingLeft = typeof x === "function" ? x : constant_default(+x), treemap) : paddingLeft;
	};
	return treemap;
}
// src/viz/charts/hierarchy.ts
function root(input) {
	return hierarchy(toHierarchy(input), (d) => d.children);
}
function path(node) {
	return node.ancestors().reverse().map((n) => n.data.name).join(" / ");
}
function plotArea(options) {
	const top = options.title ? options.fontSize * 2.4 : options.fontSize * .5;
	const pad = options.fontSize * .5;
	return {
		left: pad,
		top,
		width: options.width - pad * 2,
		height: options.height - top - pad
	};
}
/** Sized hierarchies: leaves carry their number, or 1 when they are not numeric. */
function sized(input) {
	return root(input).sum((d) => d.children ? 0 : d.value ?? 1).sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
}
/** Colour each node by its top-level branch so the structure reads at a glance. */
function branchColors(r, options) {
	const color = ordinal().domain((r.children ?? [r]).map((c) => c.data.name + c.depth)).range(categoricalColors(options));
	return (n) => {
		const branch = n.depth === 0 ? n : n.ancestors().find((a) => a.depth === 1);
		return color(branch.data.name + branch.depth);
	};
}
/** Node-link tree (Reingold–Tilford tidy tree). Any JSON value can be drawn as its structure. */
function treeChart(input, options) {
	const r = root(input);
	const area = plotArea(options);
	const right = options.direction === "right";
	const longestLeaf = Math.max(0, ...r.leaves().map((n) => n.data.name.length));
	const labelRoom = Math.min(options.width / 3, Math.max(options.fontSize * 4, longestLeaf * options.fontSize * .6 + options.radius + 6));
	const breadth = right ? area.height : area.width;
	const rootRoom = Math.min(options.width / 4, r.data.name.length * options.fontSize * .6 + options.radius + 6);
	const depth = right ? area.width - labelRoom - rootRoom : area.height - options.fontSize * 3;
	const laid = tree_default().size([breadth, Math.max(1, depth)])(r);
	const pos = (n) => right ? [n.y + rootRoom, n.x] : [n.x, n.y + options.fontSize];
	const color = options.color ?? categoricalColors(options)[0];
	const link = right ? linkHorizontal() : linkVertical();
	const links = laid.links().map((l) => el("path", {
		d: link({
			source: pos(l.source),
			target: pos(l.target)
		}) ?? "",
		fill: "none",
		stroke: "#b5b5b5",
		"stroke-width": 1.2
	}));
	const fmt = valueFormat(options);
	const nodes = laid.descendants().map((n) => {
		const [x, y] = pos(n);
		const leaf = !n.children;
		const labelAttrs = right ? {
			x: leaf ? options.radius + 3 : -options.radius - 3,
			dy: "0.32em",
			"text-anchor": leaf ? "start" : "end"
		} : {
			y: leaf ? options.radius + options.fontSize : -options.radius - 3,
			"text-anchor": "middle"
		};
		return el("g", {
			class: leaf ? "node leaf" : "node",
			transform: translate(x, y),
			"data-depth": n.depth
		}, el("circle", {
			r: Math.max(1.5, options.radius),
			fill: leaf ? "#ffffff" : color,
			stroke: color,
			"stroke-width": 1.5
		}, title(path(n) + (n.data.value !== void 0 && !n.children ? ` (${fmt(n.data.value)})` : ""))), options.labels || laid.descendants().length <= 60 ? textEl("text", labelAttrs, n.data.name) : "");
	});
	return svgDocument(options, heading(options), el("g", {
		class: "marks",
		transform: translate(area.left, area.top)
	}, ...links, ...nodes));
}
function treemapChart(input, options) {
	const area = plotArea(options);
	const r = sized(input);
	const laid = treemap_default().tile(squarify_default).size([area.width, area.height]).paddingInner(1).paddingOuter(2).paddingTop((n) => n.depth > 0 && n.children ? options.fontSize * 1.3 : 2).round(true)(r);
	const color = branchColors(laid, options);
	const fmt = valueFormat(options);
	const cells = laid.descendants().filter((n) => n.depth > 0).map((n) => {
		const w = n.x1 - n.x0;
		const h = n.y1 - n.y0;
		const fill = color(n);
		const showLabel = w > options.fontSize * 2.5 && h > options.fontSize * 1.2;
		const text = n.children ? n.data.name : `${n.data.name}${options.labels ? " " + fmt(n.value ?? 0) : ""}`;
		return el("g", {
			class: n.children ? "group" : "leaf",
			transform: translate(n.x0, n.y0),
			"data-depth": n.depth
		}, el("rect", {
			width: w,
			height: h,
			fill,
			"fill-opacity": n.children ? .35 : .9
		}, title(`${path(n)}: ${fmt(n.value ?? 0)}`)), showLabel ? textEl("text", {
			x: 3,
			y: options.fontSize * 1.05,
			fill: n.children ? "#222222" : contrastText(fill)
		}, clip(text, w, options.fontSize)) : "");
	});
	return svgDocument(options, heading(options), el("g", {
		class: "marks",
		transform: translate(area.left, area.top)
	}, ...cells));
}
function packChart(input, options) {
	const area = plotArea(options);
	const size = Math.min(area.width, area.height);
	const laid = pack_default().size([size, size]).padding(3)(sized(input));
	const shade = sequential(sequentialInterpolator(options, "blues")).domain([-1, Math.max(1, laid.height) + 1]);
	const fmt = valueFormat(options);
	const circles = laid.descendants().map((n) => {
		const fill = n.children ? shade(n.depth) : options.color ?? "#ffffff";
		return el("g", {
			class: n.children ? "group" : "leaf",
			transform: translate(n.x, n.y),
			"data-depth": n.depth
		}, el("circle", {
			r: n.r,
			fill,
			stroke: shade(n.depth + 1),
			"stroke-width": 1
		}, title(`${path(n)}: ${fmt(n.value ?? 0)}`)), !n.children && n.r > options.fontSize * 1.5 ? textEl("text", {
			"text-anchor": "middle",
			dy: "0.32em"
		}, clip(n.data.name, n.r * 2, options.fontSize)) : "");
	});
	return svgDocument(options, heading(options), el("g", {
		class: "marks",
		transform: translate(area.left + (area.width - size) / 2, area.top + (area.height - size) / 2)
	}, ...circles));
}
function sunburstChart(input, options) {
	const area = plotArea(options);
	const radius = Math.min(area.width, area.height) / 2;
	const laid = partition_default().size([2 * Math.PI, radius])(sized(input));
	const color = branchColors(laid, options);
	const fmt = valueFormat(options);
	const shape = arc().startAngle((d) => d.x0).endAngle((d) => d.x1).padAngle((d) => Math.min((d.x1 - d.x0) / 2, .005)).innerRadius((d) => d.y0).outerRadius((d) => d.y1 - 1);
	const arcs = laid.descendants().filter((n) => n.depth > 0).map((n) => {
		const fill = color(n);
		const mid = (n.x0 + n.x1) / 2;
		const r = (n.y0 + n.y1) / 2;
		const fits = (n.x1 - n.x0) * r > options.fontSize * 1.2 && n.y1 - n.y0 > options.fontSize * 2;
		const angle = mid * 180 / Math.PI - 90;
		const flip = angle > 90 ? 180 : 0;
		return el("g", {
			class: n.children ? "group" : "leaf",
			"data-depth": n.depth
		}, el("path", {
			d: shape(n) ?? "",
			fill,
			"fill-opacity": 1 - n.depth * .12
		}, title(`${path(n)}: ${fmt(n.value ?? 0)}`)), options.labels && fits ? textEl("text", {
			transform: `rotate(${angle}) translate(${r},0) rotate(${flip})`,
			"text-anchor": "middle",
			dy: "0.32em",
			fill: contrastText(fill)
		}, clip(n.data.name, n.y1 - n.y0, options.fontSize)) : "");
	});
	return svgDocument(options, heading(options), el("g", {
		class: "marks",
		transform: translate(area.left + area.width / 2, area.top + area.height / 2)
	}, ...arcs, textEl("text", {
		"text-anchor": "middle",
		dy: "0.32em",
		"font-weight": "bold"
	}, clip(laid.data.name, laid.children?.[0]?.y0 ?? radius, options.fontSize))));
}
/** Shorten a label to roughly fit `width` pixels at `fontSize`. */
function clip(text, width, fontSize) {
	const max = Math.floor((width - 4) / (fontSize * .6));
	if (max <= 1) return "";
	return text.length > max ? text.slice(0, max - 1) + "…" : text;
}
// src/viz/charts/pie.ts
function pieChart(input, options) {
	const data = toCategoryData(input);
	const series = data.series[0];
	const slices = data.labels.map((name, index) => ({
		name,
		value: series.values[index],
		index
	})).filter((s) => Number.isFinite(s.value));
	if (slices.some((s) => s.value < 0)) throw new VizError("INVALID_DATA", "pie values must not be negative");
	const total = sum(slices, (s) => s.value);
	const colors = categoricalColors(options);
	const fmt = valueFormat(options);
	const percent = valueFormat({
		...options,
		format: ".1%"
	});
	const top = options.title ? options.fontSize * 2.4 : options.fontSize * .6;
	const key = legend(options, slices.map((s) => ({
		name: s.name,
		color: colors[s.index % colors.length]
	})), top);
	const plotTop = top + key.height + options.fontSize * .5;
	const radius = Math.max(4, Math.min(options.width, options.height - plotTop) / 2 - options.fontSize);
	const cx = options.width / 2;
	const cy = plotTop + (options.height - plotTop) / 2;
	const layout = pie$1().value((s) => s.value).padAngle(slices.length > 1 ? .005 : 0);
	if (options.sort === "none") layout.sort(null);
	else layout.sort((a, b) => options.sort === "ascending" ? a.value - b.value : b.value - a.value);
	const arcs = layout(slices);
	const inner = radius * options.innerRadius;
	const shape = arc().innerRadius(inner).outerRadius(radius).cornerRadius(slices.length > 1 ? 1 : 0);
	const labelArc = arc().innerRadius(inner ? (inner + radius) / 2 : radius * .62).outerRadius(inner ? (inner + radius) / 2 : radius * .62);
	const paths = arcs.map((a) => el("path", {
		d: shape(a) ?? "",
		fill: colors[a.data.index % colors.length],
		stroke: options.background ?? "#ffffff",
		"stroke-width": 1,
		"data-index": a.data.index
	}, title(`${a.data.name}: ${fmt(a.data.value)} (${total ? percent(a.data.value / total) : "0%"})`)));
	const labels = options.labels ? arcs.filter((a) => a.endAngle - a.startAngle > .25).map((a) => {
		const [lx, ly] = labelArc.centroid(a);
		return textEl("text", {
			x: lx,
			y: ly,
			dy: "0.32em",
			"text-anchor": "middle",
			fill: "#ffffff",
			"font-weight": "bold"
		}, options.format ? fmt(a.data.value) : percent(total ? a.data.value / total : 0));
	}) : [];
	const center = inner > options.fontSize * 3 ? textEl("text", {
		"text-anchor": "middle",
		dy: "0.32em",
		"font-size": options.fontSize * 1.4,
		"font-weight": "bold",
		class: "total"
	}, fmt(total)) : "";
	return svgDocument(options, heading(options), key.markup, el("g", {
		class: "marks",
		transform: translate(cx, cy)
	}, ...paths, ...labels, center));
}
// src/viz/text.ts
/** Text renderings for variable monitors, which cannot show SVG. */
var LEVELS = "▁▂▃▄▅▆▇█";
/** A Unicode sparkline. Unlike the legacy bar text, negative values are allowed. */
function sparkline(input) {
	const values = toNumbers(input);
	const [lo, hi] = extent(values);
	const base = Math.min(0, lo);
	const span = hi - base;
	return values.map((v) => span === 0 ? LEVELS[0] : LEVELS[Math.min(7, Math.floor((v - base) / span * 7.999))]).join("");
}
/** An indented outline of any JSON value, using box-drawing characters. */
function outline(input, rootName = "$") {
	const root = hierarchy(toHierarchy(input, rootName), (d) => d.children);
	const lines = [];
	root.eachBefore((node) => {
		let prefix = "";
		const chain = node.ancestors().reverse().slice(1);
		chain.forEach((n, i) => {
			const last = n.parent.children.at(-1) === n;
			prefix += i === chain.length - 1 ? last ? "└─ " : "├─ " : last ? "   " : "│  ";
		});
		lines.push(prefix + node.data.name);
	});
	return lines.join("\n");
}
var STATISTICS = [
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
];
/** Summary statistics from d3-array. `variance` and `deviation` are sample statistics (n − 1). */
function statistic(input, stat) {
	const values = toNumbers(input);
	switch (stat) {
		case "count": return values.length;
		case "sum": return sum(values);
		case "min": return extent(values)[0];
		case "max": return extent(values)[1];
		case "mean": return mean(values);
		case "median": return median(values);
		case "variance": return variance(values) ?? 0;
		case "deviation": return deviation(values) ?? 0;
		case "q1": return quantile(values, .25);
		case "q3": return quantile(values, .75);
		case "range": return extent(values)[1] - extent(values)[0];
		default: throw new VizError("INVALID_OPTIONS", "unknown statistic");
	}
}
// src/viz/index.ts
/**
* A d3-based chart library that renders JSON data to self-contained SVG text.
*
* It uses only d3's DOM-free modules (array, scale, shape, hierarchy, format, scale-chromatic), so
* it runs unchanged in TurboWarp's sandboxed extension worker, in Node.js and in browsers.
*
* ```ts
* import {render} from '@kubohiroya/turbowarp-structured-data-visualizer/viz';
* const svg = render({type: 'bar', data: {a: 3, b: 5}, options: {title: 'Votes', labels: true}});
* ```
*/
var CHARTS = {
	bar: {
		render: barChart,
		defaults: {}
	},
	line: {
		render: lineChart,
		defaults: {}
	},
	area: {
		render: areaChart,
		defaults: { points: false }
	},
	scatter: {
		render: scatterChart,
		defaults: { radius: 4 }
	},
	histogram: {
		render: histogramChart,
		defaults: {}
	},
	pie: {
		render: pieChart,
		defaults: { height: 320 }
	},
	donut: {
		render: pieChart,
		defaults: {
			height: 320,
			innerRadius: .55
		}
	},
	heatmap: {
		render: heatmapChart,
		defaults: {}
	},
	tree: {
		render: treeChart,
		defaults: { radius: 4 }
	},
	treemap: {
		render: treemapChart,
		defaults: {}
	},
	pack: {
		render: packChart,
		defaults: { height: 480 }
	},
	sunburst: {
		render: sunburstChart,
		defaults: {
			height: 480,
			labels: true
		}
	}
};
Object.freeze(Object.keys(CHARTS));
function isChartType(type) {
	return Object.hasOwn(CHARTS, type);
}
/** Render a chart to SVG text. Throws `VizError` for unusable data or options. */
function render(spec) {
	if (!isChartType(spec.type)) throw new VizError("UNKNOWN_CHART", `unknown chart type ${String(spec.type)}`);
	const chart = CHARTS[spec.type];
	const options = resolveOptions(spec.options, chart.defaults);
	return chart.render(parseJson(spec.data), options);
}
/** Like `render`, but returns an empty string instead of throwing, as Scratch reporters expect. */
function tryRender(spec) {
	try {
		return render(spec);
	} catch (error) {
		if (error instanceof VizError) return "";
		throw error;
	}
}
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
/*!
* This file includes the following third-party software.
*
* d3-array@3.2.5, d3-color@3.1.1, d3-format@3.1.3, d3-interpolate@3.0.2, d3-scale@4.0.3, d3-shape@3.2.1
*
* Copyright 2010-2026 Mike Bostock
*
* Permission to use, copy, modify, and/or distribute this software for any purpose
* with or without fee is hereby granted, provided that the above copyright notice
* and this permission notice appear in all copies.
*
* THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
* REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
* FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
* INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
* OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
* TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
* THIS SOFTWARE.
*
* d3-hierarchy@3.1.2
*
* Copyright 2010-2021 Mike Bostock
*
* Permission to use, copy, modify, and/or distribute this software for any purpose
* with or without fee is hereby granted, provided that the above copyright notice
* and this permission notice appear in all copies.
*
* THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
* REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
* FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
* INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
* OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
* TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
* THIS SOFTWARE.
*
* d3-path@3.1.1
*
* Copyright 2015-2026 Mike Bostock
*
* Permission to use, copy, modify, and/or distribute this software for any purpose
* with or without fee is hereby granted, provided that the above copyright notice
* and this permission notice appear in all copies.
*
* THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
* REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
* FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
* INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
* OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
* TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
* THIS SOFTWARE.
*
* d3-scale-chromatic@3.1.1
*
* Copyright 2010-2026 Mike Bostock
*
* Permission to use, copy, modify, and/or distribute this software for any purpose
* with or without fee is hereby granted, provided that the above copyright notice
* and this permission notice appear in all copies.
*
* THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
* REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
* FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
* INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
* OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
* TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
* THIS SOFTWARE.
*
* Apache-Style Software License for ColorBrewer software and ColorBrewer Color Schemes
*
* Copyright 2002 Cynthia Brewer, Mark Harrower, and The Pennsylvania State University
*
* Licensed under the Apache License, Version 2.0 (the "License"); you may not use
* this file except in compliance with the License. You may obtain a copy of the
* License at
*
* http://www.apache.org/licenses/LICENSE-2.0
*
* Unless required by applicable law or agreed to in writing, software distributed
* under the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR
* CONDITIONS OF ANY KIND, either express or implied. See the License for the
* specific language governing permissions and limitations under the License.
*/

})(Scratch);
