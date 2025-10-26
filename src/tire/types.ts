export interface ITire {
    getCompound(): TireCompound
    getWeight(): number
    getTractionScore(): number
    getDurabilityFactor(): number
    displayTireSpecs(): void
}

export enum TireCompound {
    STANDARD = 'standard road',
    PERFORMANCE = 'performance street',
    SEMI_SLICK = 'semi slick track',
    RACE_SLICK = 'race slick soft',
}