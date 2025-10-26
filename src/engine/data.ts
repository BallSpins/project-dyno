// src/engine/data.ts

import { 
    FuelType, FuelSystem, ForcedInductionType, TurboPreset, EngineConfiguration,
    ValveCountPerCylinder, CamshaftPreset, BlockMaterial, HeadMaterial, ComponentTier,
    ManifoldType,
    FuelMixture
} from './types'

// --- KONSTANTA ---

export const HP_PER_KW = 1.34102
export const KW_TORQUE_RPM_FORMULA_DIVISOR = 9549
export const TORQUE_BMEP_FORMULA_DIVISOR = 0.1256 // 4 * PI / 1000

// --- LOOKUP MAPS ---

// N_A_BMEP_MAP: BMEP Dasar untuk Naturally Aspirated (bar)
export const N_A_BMEP_MAP = {
    [FuelType.PETROL]: {
        [FuelSystem.CARBURETOR]: 9.5,
        [FuelSystem.INJECTION]: 10.5,
    },
    [FuelType.DIESEL]: {
        [FuelSystem.CARBURETOR]: 13.0,
        [FuelSystem.INJECTION]: 14.0,
    }
}

// FORCED_INDUCTION_MULTIPLIER: Faktor pengali BMEP
export const FORCED_INDUCTION_MULTIPLIER = {
    [ForcedInductionType.TURBO]: {
        [TurboPreset.FUEL_ECONOMY]: 1.25, [TurboPreset.BALANCED]: 1.5, [TurboPreset.RACE]: 1.8,
    },
    [ForcedInductionType.TWIN_TURBO]: { 
        [TurboPreset.FUEL_ECONOMY]: 1.3, [TurboPreset.BALANCED]: 1.55, [TurboPreset.RACE]: 1.85,
    },
    [ForcedInductionType.QUAD_TURBO]: { 
        [TurboPreset.FUEL_ECONOMY]: 1.5, [TurboPreset.BALANCED]: 1.8, [TurboPreset.RACE]: 2.2,
    },
    [ForcedInductionType.SUPERCHARGER]: { 
        [TurboPreset.FUEL_ECONOMY]: 1.2, [TurboPreset.BALANCED]: 1.45, [TurboPreset.RACE]: 1.75,
    },
}

// ENGINE_CONFIG_EFFICIENCY: Faktor efisiensi untuk konfigurasi mesin
export const ENGINE_CONFIG_EFFICIENCY: Record<EngineConfiguration, Record<number, number>> = {
    [EngineConfiguration.INLINE]: {
        1: 0.92, 2: 0.95, 3: 0.98, 4: 1.00, 5: 1.02, 6: 1.03,
    },
    [EngineConfiguration.V]: {
        2: 0.96, 4: 0.98, 6: 1.05, 8: 1.08, 10: 1.10, 12: 1.12, 16: 1.15
    }
}

export const FUEL_CHARACTERISTICS = {
    [FuelType.DIESEL]: {
        maxRpmMultiplier: 0.72,
        torqueRpmPosition: 0.45, // BMEP puncak ~45% dari Max RPM
        bmepCeiling: 25.0,
    },
    [FuelType.PETROL]: {
        maxRpmMultiplier: 1.0,
        torqueRpmPosition: 0.65, // BMEP puncak ~65% dari Max RPM
        bmepCeiling: 30.0,
    }
}

// POWER_REDUCTION_FACTORS: Faktor reduksi total (gesekan/parasitic losses)
export const POWER_REDUCTION_FACTORS = {
    [FuelType.DIESEL]: {
        [ForcedInductionType.NONE]: 0.85,
        [ForcedInductionType.TURBO]: { [TurboPreset.FUEL_ECONOMY]: 0.75, [TurboPreset.BALANCED]: 0.80, [TurboPreset.RACE]: 0.85 },
        [ForcedInductionType.TWIN_TURBO]: { [TurboPreset.FUEL_ECONOMY]: 0.77, [TurboPreset.BALANCED]: 0.82, [TurboPreset.RACE]: 0.87 },
        [ForcedInductionType.QUAD_TURBO]: { [TurboPreset.FUEL_ECONOMY]: 0.78, [TurboPreset.BALANCED]: 0.83, [TurboPreset.RACE]: 0.88 },
        [ForcedInductionType.SUPERCHARGER]: { [TurboPreset.FUEL_ECONOMY]: 0.76, [TurboPreset.BALANCED]: 0.81, [TurboPreset.RACE]: 0.86 },
    },
    [FuelType.PETROL]: {
        [ForcedInductionType.NONE]: 0.90,
        [ForcedInductionType.TURBO]: { [TurboPreset.FUEL_ECONOMY]: 0.85, [TurboPreset.BALANCED]: 0.90, [TurboPreset.RACE]: 0.95 },
        [ForcedInductionType.TWIN_TURBO]: { [TurboPreset.FUEL_ECONOMY]: 0.86, [TurboPreset.BALANCED]: 0.91, [TurboPreset.RACE]: 0.96 },
        [ForcedInductionType.QUAD_TURBO]: { [TurboPreset.FUEL_ECONOMY]: 0.87, [TurboPreset.BALANCED]: 0.92, [TurboPreset.RACE]: 0.97 },
        [ForcedInductionType.SUPERCHARGER]: { [TurboPreset.FUEL_ECONOMY]: 0.84, [TurboPreset.BALANCED]: 0.89, [TurboPreset.RACE]: 0.94 },
    }
}

// VALVE_EFFICIENCY_MULTIPLIER: Memengaruhi BMEP puncak (seberapa baik mesin "bernapas")
export const VALVE_EFFICIENCY_MULTIPLIER: Record<ValveCountPerCylinder, number> = {
    [ValveCountPerCylinder.TWO]: 0.95, 
    [ValveCountPerCylinder.THREE]: 1.00,
    [ValveCountPerCylinder.FOUR]: 1.05, 
}

// CAMSHAFT_TORQUE_RPM_ADJUSTMENT: Menggeser posisi torsi relatif terhadap persentase dasar
const CAMSHAFT_TORQUE_RPM_ADJUSTMENT_DIESEL = {
    [CamshaftPreset.UTILITY_LOW_RPM]: -0.10, 
    [CamshaftPreset.BALANCED_ROAD]: 0.0,
    [CamshaftPreset.PERFORMANCE_HIGH_RPM]: 0.10, 
}

const CAMSHAFT_TORQUE_RPM_ADJUSTMENT_PETROL = {
    [CamshaftPreset.UTILITY_LOW_RPM]: -0.05, 
    [CamshaftPreset.BALANCED_ROAD]: 0.0,
    [CamshaftPreset.PERFORMANCE_HIGH_RPM]: 0.15, 
}

export const CAMSHAFT_TORQUE_RPM_ADJUSTMENT = {
    [FuelType.DIESEL]: CAMSHAFT_TORQUE_RPM_ADJUSTMENT_DIESEL,
    [FuelType.PETROL]: CAMSHAFT_TORQUE_RPM_ADJUSTMENT_PETROL,
}

// CAMSHAFT_POWER_FACTOR: Memengaruhi Tenaga Puncak (HP)
export const CAMSHAFT_POWER_FACTOR: Record<CamshaftPreset, number> = {
    [CamshaftPreset.UTILITY_LOW_RPM]: 0.95,
    [CamshaftPreset.BALANCED_ROAD]: 1.0,
    [CamshaftPreset.PERFORMANCE_HIGH_RPM]: 1.08, 
}

export const BLOCK_DATA = {
    [BlockMaterial.CAST_IRON]: { weightFactor: 1.0, costFactor: 1.0, reliabilityBase: 4.5, maxRpmMultiplier: 0.95 },
    [BlockMaterial.ALUMINUM]: { weightFactor: 0.6, costFactor: 1.8, reliabilityBase: 4.0, maxRpmMultiplier: 1.0 },
    [BlockMaterial.MAGNESIUM]: { weightFactor: 0.4, costFactor: 3.5, reliabilityBase: 3.5, maxRpmMultiplier: 1.05 },
}

export const HEAD_DATA = {
    [HeadMaterial.CAST_IRON]: { weightFactor: 1.0, costFactor: 1.0, reliabilityBase: 4.3, powerMultiplier: 0.98 },
    [HeadMaterial.ALUMINUM]: { weightFactor: 0.5, costFactor: 1.5, reliabilityBase: 4.5, powerMultiplier: 1.0 },
}

// --- DATA UNTUK KOMPONEN INTERNAL (Piston, Conrod, Camshaft) ---

// Reliability dan Max RPM Tolerance adalah metrik KUNCI di sini.
// Power Multiplier digunakan untuk sedikit meningkatkan efisiensi BMEP/Power.

export const INTERNAL_COMPONENT_DATA = {
    PISTON: {
        [ComponentTier.STANDARD]: { reliabilityLoss: 0.0, maxRpmTolerance: 0.0, powerMultiplier: 1.0 },
        [ComponentTier.PERFORMANCE]: { reliabilityLoss: 0.1, maxRpmTolerance: 0.1, powerMultiplier: 1.03 },
        [ComponentTier.RACE]: { reliabilityLoss: 0.3, maxRpmTolerance: 0.2, powerMultiplier: 1.06 },
    },
    CONROD: {
        [ComponentTier.STANDARD]: { reliabilityLoss: 0.0, maxRpmTolerance: 0.0, powerMultiplier: 1.0 },
        [ComponentTier.PERFORMANCE]: { reliabilityLoss: 0.05, maxRpmTolerance: 0.15, powerMultiplier: 1.03 },
        [ComponentTier.RACE]: { reliabilityLoss: 0.15, maxRpmTolerance: 0.3, powerMultiplier: 1.05 },
    },
    CAMSHAFT: { 
        // CAMSHAFT_POWER_FACTOR yang lama sudah menangani Power. Di sini kita fokus ke Reliability.
        [ComponentTier.STANDARD]: { reliabilityLoss: 0.0, maxRpmTolerance: 0.0 }, 
        [ComponentTier.PERFORMANCE]: { reliabilityLoss: 0.05, maxRpmTolerance: 0.1 },
        [ComponentTier.RACE]: { reliabilityLoss: 0.1, maxRpmTolerance: 0.15 },
    },
}

// --- FUEL MIXTURE DATA ---
// Mempengaruhi BMEP (Torque) dan Reliability/Durability
export const FUEL_MIXTURE_DATA = {
    [FuelMixture.ECONOMY]: {
        bmepMultiplier: 0.95,   // Torsi sedikit turun
        reliabilityMultiplier: 1.05, // Lebih dingin, lebih awet
    },
    [FuelMixture.NORMAL]: {
        bmepMultiplier: 1.00,
        reliabilityMultiplier: 1.00,
    },
    [FuelMixture.PERFORMANCE]: {
        bmepMultiplier: 1.05,   // Torsi sedikit naik
        reliabilityMultiplier: 0.95, // Lebih panas, kurang awet
    },
    [FuelMixture.RACE]: {
        bmepMultiplier: 1.08,   // Torsi maksimal (pendinginan oleh bahan bakar ekstra)
        reliabilityMultiplier: 0.90, // Paling panas dan ekstrem
    },
}

// --- MANIFOLD DATA (Intake dan Exhaust) ---
// Meningkatkan BMEP (efisiensi volumetric) dan mengurangi Bobot (khusus Titanium)
export const MANIFOLD_DATA = {
    [ManifoldType.CAST]: {
        bmepMultiplier: 1.00,
        weightKg: 20, // Berat standar
        reliabilityMultiplier: 1.00,
    },
    [ManifoldType.TUBULAR]: {
        bmepMultiplier: 1.03, // Efisiensi aliran lebih baik
        weightKg: 15,
        reliabilityMultiplier: 0.98, // Lebih berisik/mudah retak
    },
    [ManifoldType.TITANIUM]: {
        bmepMultiplier: 1.05, // Aliran udara optimal
        weightKg: 5, // Sangat ringan
        reliabilityMultiplier: 0.95,
    },
}