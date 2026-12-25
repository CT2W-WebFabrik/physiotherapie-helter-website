export function sourceSet(file: string, widths: number[], format: string): string {
    if (widths.length === 0) return `images/${file}.${format}`;
    return widths
        .map((width, index) => `images/${file}${index === widths.length - 1 ? '' : `-${width}`}.${format} ${width}w`)
        .join(', ');
}
