/**
 * A tiny string-based SVG writer.
 *
 * The extension runs in a worker sandbox with no DOM, so d3-selection cannot be used. The d3
 * modules here only compute geometry; this module turns it into markup. Every attribute value and
 * text node passes through `escape`, and attribute names come only from library code.
 */

export type Attributes = Readonly<Record<string, string | number | undefined>>;

const entities: Record<string, string> = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'};

export function escape(text: string): string {
  // Control characters other than tab and newline are not allowed in XML 1.0.
  // eslint-disable-next-line no-control-regex
  return text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f￾￿]/gu, '').replace(/[&<>"']/gu, (c) => entities[c]!);
}

/** Round to two decimals and drop trailing zeros so output is short and deterministic. */
export function num(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const rounded = Math.round(value * 100) / 100;
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

function attributes(attrs: Attributes): string {
  let out = '';
  for (const [name, value] of Object.entries(attrs)) {
    if (value === undefined) continue;
    out += ` ${name}="${typeof value === 'number' ? num(value) : escape(value)}"`;
  }
  return out;
}

/** An element whose children are already serialized markup. */
export function el(name: string, attrs: Attributes = {}, ...children: string[]): string {
  const body = children.join('');
  return body ? `<${name}${attributes(attrs)}>${body}</${name}>` : `<${name}${attributes(attrs)}/>`;
}

/** An element with escaped text content. */
export function textEl(name: string, attrs: Attributes, content: string): string {
  return `<${name}${attributes(attrs)}>${escape(content)}</${name}>`;
}

export function title(content: string): string {
  return content ? textEl('title', {}, content) : '';
}

export interface DocumentOptions {
  width: number;
  height: number;
  title: string;
  background: string | undefined;
  fontFamily: string;
  fontSize: number;
  textColor: string;
}

export function svgDocument(o: DocumentOptions, ...children: string[]): string {
  const background = o.background ? el('rect', {width: o.width, height: o.height, fill: o.background}) : '';
  return el(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg',
      viewBox: `0 0 ${num(o.width)} ${num(o.height)}`,
      width: o.width,
      height: o.height,
      role: 'img',
      'aria-label': o.title || undefined,
      'font-family': o.fontFamily,
      'font-size': o.fontSize,
      fill: o.textColor
    },
    title(o.title),
    background,
    ...children
  );
}

export function translate(x: number, y: number): string {
  return `translate(${num(x)},${num(y)})`;
}

/**
 * Base64 for a UTF-8 string without relying on Buffer or TextEncoder-only helpers, so the same
 * code runs in the sandbox worker, browsers and Node.js.
 */
export function base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i]!;
    const b = bytes[i + 1];
    const c = bytes[i + 2];
    out += alphabet[a >> 2]!;
    out += alphabet[((a & 3) << 4) | ((b ?? 0) >> 4)]!;
    out += b === undefined ? '=' : alphabet[((b & 15) << 2) | ((c ?? 0) >> 6)]!;
    out += c === undefined ? '=' : alphabet[c & 63]!;
  }
  return out;
}

export function svgDataUri(svg: string): string {
  return svg ? 'data:image/svg+xml;base64,' + base64(svg) : '';
}
