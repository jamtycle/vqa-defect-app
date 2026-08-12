import type { ThermalModelOutput } from "@/lib/thermal-result";

const erf = (_x: number) => {
    const sign = _x < 0 ? -1 : 1;
    const x = Math.abs(_x);
    const t = 1 / (1 + 0.3275911 * x);
    const poly = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
    return sign * (1 - poly * Math.exp(-x * x));
};

export const normal_cdf = (_z: number) => 0.5 * (1 + erf(_z / Math.SQRT2));

export type ZChannel = { channel: string; z: number };

export type ModelConfidence = {
    value: number;
    channel: string;
    z: number;
};

const z_channels = (_output: ThermalModelOutput): ZChannel[] =>
    _output.cycles.flatMap((_cycle) =>
        (
            [
                { channel: "spatial z", z: _cycle.spatial_z },
                { channel: "level z", z: _cycle.level_z },
                { channel: "peak z", z: _cycle.peak_z },
            ] satisfies { channel: string; z: number | null | undefined }[]
        ).filter((_entry): _entry is ZChannel => typeof _entry.z === "number" && Number.isFinite(_entry.z)),
    );

export const model_confidence = (_output: ThermalModelOutput): ModelConfidence | null => {
    const channels = z_channels(_output);
    if (channels.length === 0) return null;

    const driver = channels.reduce((_worst, _current) => (_current.z > _worst.z ? _current : _worst));
    return { value: normal_cdf(driver.z), channel: driver.channel, z: driver.z };
};
