export function randomU64(): string {
    const bytes = new Uint8Array(8);
    crypto.getRandomValues(bytes);
    const view = new DataView(bytes.buffer);
    return view.getBigUint64(0).toString();
}

export function randomUUID(): string {
    return crypto.randomUUID();
}