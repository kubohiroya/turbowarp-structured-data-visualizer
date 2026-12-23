import {LIMITS, VizError} from './options.js';

/**
 * Data normalization. Charts accept the shapes that Scratch projects and the Structured Data
 * extension produce naturally (arrays, records, tables of records) and turn them into a few
 * canonical forms. Missing values (`null`) become `NaN` and are skipped by the marks.
 */

export type Json = null | boolean | number | string | Json[] | {[key: string]: Json};

export interface Series {
  name: string;
  values: number[];
}

/** Categories on one axis, one or more numeric series on the other. */
export interface CategoryData {
  labels: string[];
  series: Series[];
}

export interface Point {
  x: number;
  y: number;
  size: number | undefined;
  group: string | undefined;
  label: string | undefined;
}

export interface MatrixData {
  rows: string[];
  columns: string[];
  values: number[][];
}

export interface TreeDatum {
  name: string;
  value: number | undefined;
  children: TreeDatum[] | undefined;
}

function invalid(message: string): never {
  throw new VizError('INVALID_DATA', message);
}

export function parseJson(input: unknown): Json {
  if (typeof input !== 'string') return input as Json;
  if (input.length > LIMITS.inputLength) throw new VizError('INPUT_TOO_LARGE', `input exceeds ${LIMITS.inputLength} characters`);
  try {
    return JSON.parse(input) as Json;
  } catch {
    throw new VizError('INVALID_JSON', 'input is not valid JSON');
  }
}

const isRecord = (v: Json | undefined): v is {[key: string]: Json} => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNum = (v: Json | undefined): v is number => typeof v === 'number' && Number.isFinite(v);

function value(v: Json | undefined, where: string): number {
  if (v === null || v === undefined) return NaN;
  if (typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v))) return Number(v);
  if (!isNum(v)) invalid(`${where} must be a finite number or null`);
  return v;
}

export function label(v: Json | undefined): string {
  const text = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
  return text.length > LIMITS.labelLength ? text.slice(0, LIMITS.labelLength - 1) + '…' : text;
}

function limit(count: number, max: number = LIMITS.points) {
  if (count > max) throw new VizError('TOO_MANY_ITEMS', `at most ${max} items are supported`);
}

const LABEL_KEYS = ['label', 'name', 'key', 'category'];

function firstKey(record: {[key: string]: Json}, keys: readonly string[]): string | undefined {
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
export function toCategoryData(data: Json): CategoryData {
  if (isRecord(data)) {
    if (Array.isArray(data['labels']) && Array.isArray(data['series'])) {
      const labels = data['labels'].map(label);
      const series = data['series'].map((s, i) => {
        if (!isRecord(s) || !Array.isArray(s['values'])) invalid('each series needs a values array');
        if (s['values'].length !== labels.length) invalid('each series needs one value per label');
        return {name: label(s['name'] ?? `series ${i + 1}`), values: s['values'].map((v, j) => value(v, `series[${i}][${j}]`))};
      });
      return checked({labels, series});
    }
    const entries = Object.entries(data);
    return checked({labels: entries.map(([k]) => label(k)), series: [{name: 'value', values: entries.map(([k, v]) => value(v, k))}]});
  }
  if (!Array.isArray(data) || data.length === 0) invalid('expected a non-empty array or object');
  limit(data.length);

  if (data.every((v) => v === null || isNum(v) || (typeof v === 'string' && Number.isFinite(Number(v)) && v.trim() !== ''))) {
    return checked({labels: data.map((_, i) => String(i)), series: [{name: 'value', values: data.map((v, i) => value(v, `[${i}]`))}]});
  }

  if (data.every(Array.isArray)) {
    const rows = data as Json[][];
    if (rows.every((r) => typeof r[0] === 'string')) {
      const width = Math.max(...rows.map((r) => r.length)) - 1;
      if (width < 1) invalid('each [label, value] row needs a value');
      return checked({
        labels: rows.map((r) => label(r[0])),
        series: Array.from({length: width}, (_, s) => ({
          name: width === 1 ? 'value' : `series ${s + 1}`,
          values: rows.map((r, i) => value(r[s + 1], `[${i}][${s + 1}]`))
        }))
      });
    }
    const length = Math.max(...rows.map((r) => r.length));
    return checked({
      labels: Array.from({length}, (_, i) => String(i)),
      series: rows.map((r, s) => ({name: `series ${s + 1}`, values: Array.from({length}, (_, i) => value(r[i], `[${s}][${i}]`))}))
    });
  }

  if (data.every(isRecord)) {
    const records = data as {[key: string]: Json}[];
    const first = records[0]!;
    // An explicit label field, else the first text field, else x as in {x, y} records.
    const labelKey = firstKey(first, LABEL_KEYS) ?? Object.keys(first).find((k) => typeof first[k] === 'string') ??
      (Object.hasOwn(first, 'x') ? 'x' : undefined);
    const numericKeys = Object.hasOwn(first, 'value')
      ? ['value']
      : [...new Set(records.flatMap(Object.keys))].filter((k) => k !== labelKey && records.some((r) => isNum(r[k])));
    if (numericKeys.length === 0) invalid('records need at least one numeric field');
    return checked({
      labels: records.map((r, i) => (labelKey ? label(r[labelKey]) : String(i))),
      series: numericKeys.map((k) => ({name: label(k), values: records.map((r, i) => value(r[k], `[${i}].${k}`))}))
    });
  }
  return invalid('unsupported array shape');
}

function checked(data: CategoryData): CategoryData {
  if (data.labels.length === 0) invalid('expected at least one value');
  limit(data.labels.length * data.series.length);
  if (data.series.every((s) => s.values.every(Number.isNaN))) invalid('expected at least one number');
  return data;
}

/**
 * Accepted shapes: `[[x, y], ...]`, `[[x, y, size], ...]`, `[{"x": 1, "y": 2, "size": 3, "group": "a"}]`,
 * a plain number array, whose x is the index, and a record of numbers, whose keys label the points.
 */
export function toPoints(data: Json): Point[] {
  if (isRecord(data)) {
    // A record of numbers, as other charts accept: x is the position and the key labels the point.
    const entries = Object.entries(data);
    limit(entries.length);
    data = entries.map(([k, v], i) => ({x: i, y: v, label: k}));
  }
  if (!Array.isArray(data) || data.length === 0) invalid('expected a non-empty array of points');
  limit(data.length);
  const points = data.map((p, i): Point => {
    if (isNum(p)) return {x: i, y: p, size: undefined, group: undefined, label: undefined};
    if (Array.isArray(p)) {
      if (p.length < 2) invalid(`point ${i} needs x and y`);
      return {x: value(p[0], `[${i}][0]`), y: value(p[1], `[${i}][1]`), size: p.length > 2 ? value(p[2], `[${i}][2]`) : undefined,
        group: p.length > 3 ? label(p[3]) : undefined, label: undefined};
    }
    if (isRecord(p)) {
      const group = p['group'] ?? p['series'] ?? p['category'];
      const name = p['label'] ?? p['name'];
      return {x: value(p['x'], `[${i}].x`), y: value(p['y'], `[${i}].y`), size: p['size'] === undefined ? undefined : value(p['size'], `[${i}].size`),
        group: group === undefined ? undefined : label(group), label: name === undefined ? undefined : label(name)};
    }
    return invalid(`point ${i} must be a number, [x, y] or {x, y}`);
  });
  if (!points.some((p) => Number.isFinite(p.x) && Number.isFinite(p.y))) invalid('expected at least one point');
  return points;
}

/** True when the data looks like numeric x/y points rather than categories. */
export function isPointData(data: Json): boolean {
  return Array.isArray(data) && data.length > 0 && data.every((p) =>
    (Array.isArray(p) && p.length >= 2 && isNum(p[0]) && (isNum(p[1]) || p[1] === null)) ||
    (isRecord(p) && isNum(p['x']) && (isNum(p['y']) || p['y'] === null)));
}

export function toNumbers(data: Json): number[] {
  if (isRecord(data)) data = Object.values(data);
  if (!Array.isArray(data)) invalid('expected an array or record of numbers');
  limit(data.length);
  const values = data.map((v, i) => value(v, `[${i}]`)).filter(Number.isFinite);
  if (values.length === 0) invalid('expected at least one number');
  return values;
}

/**
 * Accepted shapes: `[[1, 2], [3, 4]]`, `{"rows": [...], "columns": [...], "values": [[...]]}`,
 * `{"a": {"x": 1, "y": 2}, "b": {...}}`, a table of records labelled by its first text column, and a
 * single row given as a number array or a record of numbers.
 */
export function toMatrix(data: Json): MatrixData {
  let result: MatrixData;
  if (isRecord(data) && Array.isArray(data['values'])) {
    const values = data['values'].map((row, r) => {
      if (!Array.isArray(row)) invalid('values must be an array of rows');
      return row.map((v, c) => value(v, `values[${r}][${c}]`));
    });
    const columnCount = Math.max(0, ...values.map((r) => r.length));
    result = {
      rows: Array.isArray(data['rows']) ? data['rows'].map(label) : values.map((_, i) => String(i)),
      columns: Array.isArray(data['columns']) ? data['columns'].map(label) : Array.from({length: columnCount}, (_, i) => String(i)),
      values
    };
  } else if (isRecord(data) && Object.values(data).every(isRecord)) {
    const rows = Object.keys(data);
    const columns = [...new Set(Object.values(data).flatMap((r) => Object.keys(r as object)))];
    result = {rows: rows.map(label), columns: columns.map(label),
      values: rows.map((r) => columns.map((c) => value((data[r] as {[key: string]: Json})[c], `${r}.${c}`)))};
  } else if (isRecord(data) && Object.keys(data).length > 0) {
    // A record of numbers is a single row.
    const columns = Object.keys(data);
    result = {rows: [''], columns: columns.map(label), values: [columns.map((c) => value(data[c], c))]};
  } else if (Array.isArray(data) && data.length > 0 && data.every((row) => isNum(row) || row === null)) {
    result = {rows: [''], columns: data.map((_, i) => String(i)), values: [data.map((v, i) => value(v, `[${i}]`))]};
  } else if (Array.isArray(data) && data.length > 0 && data.every(Array.isArray)) {
    const values = (data as Json[][]).map((row, r) => row.map((v, c) => value(v, `[${r}][${c}]`)));
    const columnCount = Math.max(...values.map((r) => r.length));
    result = {rows: values.map((_, i) => String(i)), columns: Array.from({length: columnCount}, (_, i) => String(i)), values};
  } else if (Array.isArray(data) && data.length > 0 && data.every(isRecord)) {
    const table = toCategoryData(data);
    result = {rows: table.labels, columns: table.series.map((s) => s.name),
      values: table.labels.map((_, r) => table.series.map((s) => s.values[r]!))};
  } else {
    return invalid('expected a matrix, a record of records or a table');
  }
  if (result.rows.length === 0 || result.columns.length === 0) invalid('expected at least one cell');
  if (result.rows.length !== result.values.length) invalid('rows must match the number of value rows');
  limit(result.rows.length * result.columns.length, LIMITS.matrixCells);
  return result;
}

/**
 * Any JSON value becomes a hierarchy. Objects in d3's `{name, value, children}` convention are read
 * as such; other objects and arrays become one child per key or index, and primitives become
 * leaves labelled `key: value`. A leaf's size is its number, or 1 for non-numeric leaves.
 */
export function toHierarchy(data: Json, rootName = 'root'): TreeDatum {
  let count = 0;
  const visit = (node: Json, name: string, depth: number): TreeDatum => {
    if (++count > LIMITS.hierarchyNodes) throw new VizError('TOO_MANY_ITEMS', `at most ${LIMITS.hierarchyNodes} nodes are supported`);
    if (depth > LIMITS.hierarchyDepth) throw new VizError('TOO_MANY_ITEMS', `at most ${LIMITS.hierarchyDepth} levels are supported`);
    if (isRecord(node) && (Array.isArray(node['children']) || (typeof node['name'] === 'string' && isNum(node['value']) && Object.keys(node).length <= 3))) {
      const children = Array.isArray(node['children']) ? node['children'].map((c, i) => visit(c, String(i), depth + 1)) : undefined;
      return {name: label(node['name'] ?? name), value: isNum(node['value']) ? Math.max(0, node['value']) : undefined,
        children: children && children.length ? children : undefined};
    }
    if (Array.isArray(node) || isRecord(node)) {
      const entries: [string, Json][] = Array.isArray(node) ? node.map((v, i) => [`[${i}]`, v]) : Object.entries(node);
      return {name: label(name), value: undefined, children: entries.length ? entries.map(([k, v]) => visit(v, k, depth + 1)) : undefined};
    }
    return {name: label(name === '' ? node : `${name}: ${node === null ? 'null' : String(node)}`),
      value: isNum(node) ? Math.max(0, node) : 1, children: undefined};
  };
  return visit(data, rootName, 0);
}
