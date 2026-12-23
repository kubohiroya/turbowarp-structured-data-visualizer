/**
 * A tiny string-based SVG writer.
 *
 * The extension runs in a worker sandbox with no DOM, so d3-selection cannot be used. The d3
 * modules here only compute geometry; this module turns it into markup. Every attribute value and
 * text node passes through `escape`, and attribute names come only from library code.
 */
export type Attributes = Readonly<Record<string, string | number | undefined>>;
export declare function escape(text: string): string;
/** Round to two decimals and drop trailing zeros so output is short and deterministic. */
export declare function num(value: number): string;
/** An element whose children are already serialized markup. */
export declare function el(name: string, attrs?: Attributes, ...children: string[]): string;
/** An element with escaped text content. */
export declare function textEl(name: string, attrs: Attributes, content: string): string;
export declare function title(content: string): string;
export interface DocumentOptions {
    width: number;
    height: number;
    title: string;
    background: string | undefined;
    fontFamily: string;
    fontSize: number;
    textColor: string;
}
export declare function svgDocument(o: DocumentOptions, ...children: string[]): string;
export declare function translate(x: number, y: number): string;
/**
 * Base64 for a UTF-8 string without relying on Buffer or TextEncoder-only helpers, so the same
 * code runs in the sandbox worker, browsers and Node.js.
 */
export declare function base64(text: string): string;
export declare function svgDataUri(svg: string): string;
