/** The reporter accepts the JSON text returned by Structured Data. No registry or DOM is needed. */
export function parseValues(input) {
    if (input.length > 4096)
        return [];
    try {
        const data = JSON.parse(input);
        if (Array.isArray(data) &&
            data.length <= 64 &&
            data.every((value) => Number.isFinite(value) && value >= 0))
            return data;
    }
    catch {
        // An incomplete input in a reporter should not interrupt the running project.
    }
    return [];
}
export function barText(values) {
    const max = Math.max(0, ...values);
    return values.map((v) => (v === 0 ? '·' : '▁▂▃▄▅▆▇█'[Math.max(0, Math.ceil((v / max) * 8) - 1)])).join('');
}
export function barSvg(values) {
    if (!values.length)
        return '';
    const max = Math.max(...values);
    const bars = values.map((v, i) => {
        const height = max === 0 ? 0 : Math.round((v / max) * 80);
        return `<rect x="${i * 16 + 2}" y="${84 - height}" width="12" height="${height}" fill="#2356A7"><title>[${i}] ${v}</title></rect>`;
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${values.length * 16} 88" role="img"><title>${values.join(', ')}</title>${bars.join('')}</svg>`;
}
