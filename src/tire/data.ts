import { TireCompound } from "./types";

export const TIRE_COMPOUND_DATA = {
    [TireCompound.STANDARD]: { 
        baseWeightKg: 8.0, 
        tractionScore: 2.5, // Cukup
        durabilityFactor: 1.0, // Tahan lama
    },
    [TireCompound.PERFORMANCE]: { 
        baseWeightKg: 9.5, 
        tractionScore: 3.5, // Baik
        durabilityFactor: 0.8,
    },
    [TireCompound.SEMI_SLICK]: { 
        baseWeightKg: 11.0, 
        tractionScore: 4.5, // Sangat Baik
        durabilityFactor: 0.6,
    },
    [TireCompound.RACE_SLICK]: { 
        baseWeightKg: 12.5, 
        tractionScore: 5.0, // Maksimal
        durabilityFactor: 0.3, // Cepat habis
    },
}

export const TIRE_SIZE_FACTORS = {
    // Pengali bobot per 10mm lebar
    weightPer10MmWidth: 0.5, 
    // Pengali bobot per inci diameter
    weightPerInchDiameter: 1.0, 
    // Pengali traksi per 10mm lebar (Traction meningkat karena area kontak)
    tractionPer10MmWidth: 0.05, 
}