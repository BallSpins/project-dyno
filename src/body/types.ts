export interface IBody {
    getBody(): void
    getWeight(): number
    getSafety(): number
}

export enum BodyMaterial {
    STEEL = 'steel',
    STAINLESS_STEEL = 'stainless steel',
    DURABLE_STEEL = 'durable steel',
    FIBERGLASS = 'fiberglass',
    ALUMINUM = 'aluminum',
    CARBON = 'carbon'
}

export enum Airbags {
    NONE = 'none',
    FRONT = 'front',
    FULL = 'full',
    ADVANCED = 'advanced'
}

export enum PassiveSafety {
    NONE = 'none',
    DEFAULT = 'default',
    FULL = 'full',
}
