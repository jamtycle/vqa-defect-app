export type RGB = [number, number, number];

const GREEN: RGB = [34, 197, 94];
const YELLOW: RGB = [234, 179, 8];
const RED: RGB = [220, 38, 38];

const lerp = (_a: number, _b: number, _t: number) => _a + (_b - _a) * _t;

const lerp_rgb = (_a: RGB, _b: RGB, _t: number): RGB => [
    lerp(_a[0], _b[0], _t),
    lerp(_a[1], _b[1], _t),
    lerp(_a[2], _b[2], _t),
];

export const green_to_red = (_value: number): RGB => {
    const t = Math.min(1, Math.max(0, _value));
    return t < 0.5 ? lerp_rgb(GREEN, YELLOW, t * 2) : lerp_rgb(YELLOW, RED, (t - 0.5) * 2);
};
