/**
 * Data normalization. Charts accept the shapes that Scratch projects and the Structured Data
 * extension produce naturally (arrays, records, tables of records) and turn them into a few
 * canonical forms. Missing values (`null`) become `NaN` and are skipped by the marks.
 */
export type Json = null | boolean | number | string | Json[] | {
    [key: string]: Json;
};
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
export declare function parseJson(input: unknown): Json;
export declare function label(v: Json | undefined): string;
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
export declare function toCategoryData(data: Json): CategoryData;
/**
 * Accepted shapes: `[[x, y], ...]`, `[[x, y, size], ...]`, `[{"x": 1, "y": 2, "size": 3, "group": "a"}]`,
 * a plain number array, whose x is the index, and a record of numbers, whose keys label the points.
 */
export declare function toPoints(data: Json): Point[];
/** True when the data looks like numeric x/y points rather than categories. */
export declare function isPointData(data: Json): boolean;
export declare function toNumbers(data: Json): number[];
/**
 * Accepted shapes: `[[1, 2], [3, 4]]`, `{"rows": [...], "columns": [...], "values": [[...]]}`,
 * `{"a": {"x": 1, "y": 2}, "b": {...}}`, a table of records labelled by its first text column, and a
 * single row given as a number array or a record of numbers.
 */
export declare function toMatrix(data: Json): MatrixData;
/**
 * Any JSON value becomes a hierarchy. Objects in d3's `{name, value, children}` convention are read
 * as such; other objects and arrays become one child per key or index, and primitives become
 * leaves labelled `key: value`. A leaf's size is its number, or 1 for non-numeric leaves.
 */
export declare function toHierarchy(data: Json, rootName?: string): TreeDatum;
