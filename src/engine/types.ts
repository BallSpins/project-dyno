export interface IEngine {
    engineStart(): void
    getDisplacement(): number
    getPeakTorqueNm(): number
    getPeakPowerHp(): number
    getFuelSystem(): FuelSystem
    getWeight(): number
    getReliability(): number
}

export enum EngineConfiguration {
    V = 'V',
    INLINE = 'Inline',
}

export enum FuelType {
    PETROL = 'petrol',
    DIESEL = 'diesel',
}

export enum ForcedInductionType {
    NONE = 'none',
    TURBO = 'turbocharger',
    TWIN_TURBO = 'twin turbo',
    QUAD_TURBO = 'quad turbo',
    SUPERCHARGER = 'supercharger',
}

export enum TurboPreset {
    FUEL_ECONOMY = 'fuel economy',
    BALANCED = 'balanced',
    RACE = 'race',
}

export enum FuelSystem {
    CARBURETOR = 'carburetor',
    INJECTION = 'injection',
}

export enum ValveCountPerCylinder {
    TWO = 2,
    THREE = 3,
    FOUR = 4,
}

export enum CamshaftPreset {
    UTILITY_LOW_RPM = 'utility low rpm', 
    BALANCED_ROAD = 'balanced road', 
    PERFORMANCE_HIGH_RPM = 'performance high rpm', 
}

export enum BlockMaterial {
    CAST_IRON = 'cast iron',
    ALUMINUM = 'aluminum',
    MAGNESIUM = 'magnesium',
}

export enum HeadMaterial {
    CAST_IRON = 'cast iron',
    ALUMINUM = 'aluminum',
}

export enum ComponentTier {
    STANDARD = 'standard',
    PERFORMANCE = 'performance',
    RACE = 'race',
}

export enum FuelMixture {
    ECONOMY = 'economy (lean)',       // Irit
    NORMAL = 'normal (stoich)',       // Standard
    PERFORMANCE = 'performance (rich)', // Power Maksimal
    RACE = 'race (very rich)',        // Balap (Pendinginan ekstra)
}

export enum ManifoldType {
    CAST = 'cast iron (standard)',
    TUBULAR = 'tubular steel (performance)',
    TITANIUM = 'titanium (race)',
}