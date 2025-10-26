// src/engine/Engine.ts

import {
    IEngine, FuelType, FuelSystem, EngineConfiguration,
    ForcedInductionType, TurboPreset, ValveCountPerCylinder, 
    CamshaftPreset, BlockMaterial, HeadMaterial, ComponentTier, 
    FuelMixture,
    ManifoldType
} from './types'

import {
    HP_PER_KW, KW_TORQUE_RPM_FORMULA_DIVISOR, TORQUE_BMEP_FORMULA_DIVISOR,
    N_A_BMEP_MAP, FORCED_INDUCTION_MULTIPLIER, ENGINE_CONFIG_EFFICIENCY,
    FUEL_CHARACTERISTICS, POWER_REDUCTION_FACTORS,
    VALVE_EFFICIENCY_MULTIPLIER, CAMSHAFT_TORQUE_RPM_ADJUSTMENT, CAMSHAFT_POWER_FACTOR,
    BLOCK_DATA, HEAD_DATA, INTERNAL_COMPONENT_DATA,
    FUEL_MIXTURE_DATA,
    MANIFOLD_DATA
} from './data'

class Engine implements IEngine {
    private name: string
    private cylinder: number
    private configuration: EngineConfiguration
    private bore: number
    private stroke: number
    private fuelType: FuelType
    private fuelSystem: FuelSystem
    private maxRpm: number
    private forcedInductionType: ForcedInductionType
    private turboPreset: TurboPreset | null
    private valveCountPerCylinder: ValveCountPerCylinder
    private camshaftPreset: CamshaftPreset
    private blockMaterial: BlockMaterial
    private headMaterial: HeadMaterial
    private pistonTier: ComponentTier
    private conrodTier: ComponentTier
    private camshaftTier: ComponentTier
    private fuelMixture: FuelMixture
    private intakeManifold: ManifoldType
    private exhaustManifold: ManifoldType

    constructor(
        name: string,
        cylinder: number,
        configuration: EngineConfiguration,
        bore: number,
        stroke: number,
        fuelType: FuelType,
        fuelSystem: FuelSystem,
        maxRpm: number,
        valveCountPerCylinder: ValveCountPerCylinder = ValveCountPerCylinder.FOUR, 
        camshaftPreset: CamshaftPreset = CamshaftPreset.BALANCED_ROAD,
        forcedInductionType: ForcedInductionType = ForcedInductionType.NONE,
        turboPreset: TurboPreset | null = null,
        blockMaterial: BlockMaterial = BlockMaterial.CAST_IRON,
        headMaterial: HeadMaterial = HeadMaterial.CAST_IRON,
        pistonTier: ComponentTier = ComponentTier.STANDARD,
        conrodTier: ComponentTier = ComponentTier.STANDARD,
        camshaftTier: ComponentTier = ComponentTier.STANDARD,
        fuelMixture: FuelMixture = FuelMixture.NORMAL,
        intakeManifold: ManifoldType = ManifoldType.CAST,
        exhaustManifold: ManifoldType = ManifoldType.CAST
    ) {
        this.name = name
        this.cylinder = cylinder
        this.configuration = configuration
        this.bore = bore
        this.stroke = stroke
        this.fuelType = fuelType
        this.fuelSystem = fuelSystem
        this.maxRpm = maxRpm
        this.valveCountPerCylinder = valveCountPerCylinder
        this.camshaftPreset = camshaftPreset
        this.forcedInductionType = forcedInductionType
        this.turboPreset = turboPreset
        this.blockMaterial = blockMaterial
        this.headMaterial = headMaterial
        this.pistonTier = pistonTier
        this.conrodTier = conrodTier
        this.camshaftTier = camshaftTier
        this.fuelMixture = fuelMixture
        this.intakeManifold = intakeManifold
        this.exhaustManifold = exhaustManifold
    }

    // --- GETTERS PUBLIK (IEngine) ---

    getFuelSystem(): FuelSystem {
        return this.fuelSystem
    }

    getDisplacement(): number {
        const boreCm = this.bore / 10 
        const strokeCm = this.stroke / 10 

        const singleCylinderVolume = (Math.PI / 4) * (boreCm ** 2) * strokeCm
        const totalDisplacement = singleCylinderVolume * this.cylinder

        return parseFloat(totalDisplacement.toFixed(2)) // cc
    }

    getPeakTorqueNm(): number {
        const displacementCc = this.getDisplacement()
        const displacementL = displacementCc / 1000
        const peakBmep = this.getBmep()

        // Peak Torque (Nm) = (BMEP * Displacement L) / (4 * PI / 1000)
        const peakTorque = (peakBmep * displacementL) / TORQUE_BMEP_FORMULA_DIVISOR

        return parseFloat(peakTorque.toFixed(2))
    }

    getPeakPowerHp(): number {
        const powerKw = this.getPeakPowerKw()
        const powerHp = powerKw * HP_PER_KW
        return parseFloat(powerHp.toFixed(2))
    }

    // --- PERHITUNGAN INTERNAL PRIVATE ---

    private getConfigurationEfficiency(): number {
        return ENGINE_CONFIG_EFFICIENCY[this.configuration]?.[this.cylinder] || 1.0
    }

    private getFuelTypeCharacteristics() {
        return FUEL_CHARACTERISTICS[this.fuelType]
    }

    private getPowerReductionFactor(): number {
        const fuelTypeFactors = POWER_REDUCTION_FACTORS[this.fuelType]

        if (this.forcedInductionType === ForcedInductionType.NONE) {
            return fuelTypeFactors[ForcedInductionType.NONE] as number
        }

        const preset = this.turboPreset ?? TurboPreset.BALANCED
        const factor = fuelTypeFactors[this.forcedInductionType]?.[preset]

        return factor || 0.8
    }

    private getBmep(): number {
        // 1. Ambil BMEP Dasar (Naturally Aspirated)
        const baseBmep = N_A_BMEP_MAP[this.fuelType][this.fuelSystem] || 10.0
        let finalBmep = baseBmep

        // 2. Cek Forced Induction
        if (this.forcedInductionType !== ForcedInductionType.NONE && this.turboPreset) {
            const multiplierMap = FORCED_INDUCTION_MULTIPLIER[this.forcedInductionType]
            const multiplier = multiplierMap[this.turboPreset] || 1.0
            finalBmep = baseBmep * multiplier
        }

        // 2. Aplikasikan Multiplier dari Fuel Mixture (BARU)
        finalBmep *= FUEL_MIXTURE_DATA[this.fuelMixture].bmepMultiplier;

        // 3. Aplikasikan Multiplier dari Intake & Exhaust Manifold (BARU)
        // Manifold yang lebih baik meningkatkan efisiensi volumetric
        finalBmep *= MANIFOLD_DATA[this.intakeManifold].bmepMultiplier;
        finalBmep *= MANIFOLD_DATA[this.exhaustManifold].bmepMultiplier;
        
        // 3. Terapkan Valve Efficiency Multiplier (Baru)
        const valveMultiplier = VALVE_EFFICIENCY_MULTIPLIER[this.valveCountPerCylinder] || 1.0
        finalBmep *= valveMultiplier

        finalBmep *= INTERNAL_COMPONENT_DATA.PISTON[this.pistonTier].powerMultiplier || 1.0;
        finalBmep *= INTERNAL_COMPONENT_DATA.CONROD[this.conrodTier].powerMultiplier || 1.0;

        const configEfficiency = this.getConfigurationEfficiency()
        const fuelChars = this.getFuelTypeCharacteristics()

        finalBmep = finalBmep * configEfficiency
        finalBmep = Math.min(finalBmep, fuelChars.bmepCeiling) // Batasi BMEP
        
        return parseFloat(finalBmep.toFixed(1))
    }

    private getRealisticMaxRpm(): number {
        const baseRpm = this.maxRpm
        const fuelChars = this.getFuelTypeCharacteristics()
        
        let realisticRpm = baseRpm * fuelChars.maxRpmMultiplier
        
        if (this.configuration === EngineConfiguration.V && this.cylinder >= 6) {
            realisticRpm *= 1.0
        }

        return Math.round(realisticRpm)
    }

    private getPeakTorqueRpm(): number {
        const fuelChars = this.getFuelTypeCharacteristics()
        const realisticMaxRpm = this.getRealisticMaxRpm()
        let baseTorqueRpm = realisticMaxRpm * fuelChars.torqueRpmPosition
        
        // Terapkan Camshaft Adjustment (Baru)
        const camAdjustmentFactor = 1 + (CAMSHAFT_TORQUE_RPM_ADJUSTMENT[this.fuelType][this.camshaftPreset] || 0.0)
        baseTorqueRpm *= camAdjustmentFactor

        // Adjust berdasarkan forced induction
        if (this.forcedInductionType !== ForcedInductionType.NONE) {
            if (this.fuelType === FuelType.DIESEL) {
                baseTorqueRpm *= 0.9
            } else {
                baseTorqueRpm *= 1.1
            }
        }

        return Math.round(baseTorqueRpm)
    }

    private getPeakPowerKw(): number {
        const maxTorque = this.getPeakTorqueNm()
        const realisticMaxRpm = this.getRealisticMaxRpm()
        
        let theoreticalPowerKw = (maxTorque * realisticMaxRpm) / KW_TORQUE_RPM_FORMULA_DIVISOR
        
        // Terapkan Camshaft Power Factor (Baru)
        theoreticalPowerKw *= CAMSHAFT_POWER_FACTOR[this.camshaftPreset] || 1.0
        
        // Terapkan reduction factor
        const reductionFactor = this.getPowerReductionFactor()
        const realisticPowerKw = theoreticalPowerKw * reductionFactor
        
        return parseFloat(realisticPowerKw.toFixed(2))
    }

    getWeight(): number {
        const displacementL = this.getDisplacement() / 1000;
        
        // 1. Hitung Bobot Dasar (Berbasis Volume dan Material Blok)
        // Angka 80 kg/L adalah faktor kasar untuk density, komponen dasar, dan desain I4 standar
        let engineWeight = 80 * displacementL; 
        
        // 2. Sesuaikan Berdasarkan Material Blok
        // Cast Iron (1.0) akan lebih berat dari Aluminum (0.6) atau Magnesium (0.4)
        engineWeight *= BLOCK_DATA[this.blockMaterial].weightFactor;
        
        // 3. Tambahkan Bobot Kepala dan Kompleksitas
        // Bobot Kepala (dikalikan factor material) + (Kompleksitas V-engine atau Inline yang lebih panjang)
        engineWeight += HEAD_DATA[this.headMaterial].weightFactor * 15 * (this.cylinder / 4);

        // 1. Tambahkan Bobot Manifold Intake (BARU)
        engineWeight += MANIFOLD_DATA[this.intakeManifold].weightKg;
        
        // 2. Tambahkan Bobot Manifold Exhaust (BARU)
        engineWeight += MANIFOLD_DATA[this.exhaustManifold].weightKg;
        
        // 4. Tambahkan Bobot Forced Induction (Turbo/Supercharger, Intercooler, Pipa)
        if (this.forcedInductionType !== ForcedInductionType.NONE) {
             // Bobot FI meningkat seiring volume dan tingkat turbo
            let fiWeight = 20; // Dasar untuk turbo kecil
            if (this.turboPreset === TurboPreset.RACE) fiWeight += 40; // Race Turbo lebih besar/lebih banyak
            if (this.cylinder >= 6) fiWeight *= 1.5; // Mesin besar perlu komponen FI yang lebih besar
            
            engineWeight += fiWeight;
        }
    
        // 5. Sesuaikan berdasarkan Konfigurasi
        if (this.configuration === EngineConfiguration.V) {
            engineWeight *= 1.05; // Mesin V lebih kompak (pendek) tetapi mungkin sedikit lebih berat karena 2 Head
        }
    
        // Mesin V8 5.1L Aluminium harus berkisar 200-250 kg.
        // Mesin V8 5.1L Cast Iron harus berkisar 300-350 kg.
    
        return parseFloat(engineWeight.toFixed(1));
}

    getReliability(): number {
        // 1. Ambil Reliability Dasar dari Material Blok dan Kepala
        let reliabilityScore = (BLOCK_DATA[this.blockMaterial].reliabilityBase + HEAD_DATA[this.headMaterial].reliabilityBase) / 2; // Rata-rata dasar ~4.0

        // 2. Kurangi berdasarkan Tingkat Komponen Internal (Reliability Loss)
        reliabilityScore -= INTERNAL_COMPONENT_DATA.PISTON[this.pistonTier].reliabilityLoss;
        reliabilityScore -= INTERNAL_COMPONENT_DATA.CONROD[this.conrodTier].reliabilityLoss;
        reliabilityScore -= INTERNAL_COMPONENT_DATA.CAMSHAFT[this.camshaftTier].reliabilityLoss;

        // 3. Penalti karena Forced Induction (Boost tinggi mengurangi keandalan)
        if (this.forcedInductionType !== ForcedInductionType.NONE && this.turboPreset === TurboPreset.RACE) {
            reliabilityScore -= 0.5;
        }

        // 4. Penalti karena Max RPM melebihi toleransi
        const maxRpmTolerance = 1 + INTERNAL_COMPONENT_DATA.CONROD[this.conrodTier].maxRpmTolerance; // Conrod adalah penentu utama
        const designMaxRpm = 8000 * maxRpmTolerance; 

        if (this.maxRpm > designMaxRpm) {
            const rpmPenalty = (this.maxRpm - designMaxRpm) / 2000; // Penalti 1 poin per 2000 RPM di atas batas aman
            reliabilityScore -= rpmPenalty;
        }

        // -----------------------------------------------------------------
        // 5. PENGARUH FUEL MIXTURE (BARU)
        // Aplikasikan multiplier ke skor saat ini.
        reliabilityScore *= FUEL_MIXTURE_DATA[this.fuelMixture].reliabilityMultiplier;
        
        // 6. PENGARUH MANIFOLD INTAKE & EXHAUST (BARU)
        // Aplikasikan multiplier ke skor saat ini.
        reliabilityScore *= MANIFOLD_DATA[this.intakeManifold].reliabilityMultiplier;
        reliabilityScore *= MANIFOLD_DATA[this.exhaustManifold].reliabilityMultiplier;

        // Pastikan skor tidak negatif dan tidak lebih dari 5
        reliabilityScore = parseFloat(Math.max(0.0, Math.min(5.0, reliabilityScore)).toFixed(2));
        const maxScore = 5.0; // Maksimum skor yang Anda tetapkan
    
        // Hitung persentase
        const percentage = (reliabilityScore / maxScore) * 100;

        return parseFloat(percentage.toFixed(1));
    }

    engineStart(): void {
        const displacement = this.getDisplacement()
        const peakTorque = this.getPeakTorqueNm()
        const peakPowerHp = this.getPeakPowerHp()
        const realisticMaxRpm = this.getRealisticMaxRpm()
        const peakTorqueRpm = this.getPeakTorqueRpm()
        const peakBmep = this.getBmep()

        const inductionDisplay = this.forcedInductionType === ForcedInductionType.NONE 
            ? 'Naturally Aspirated' 
            : `${this.forcedInductionType.toUpperCase()} (${this.turboPreset?.toUpperCase()})`

        console.log(`
Engine ${this.name} has started.

Cylinder count: ${this.cylinder}

Engine Configuration: ${this.configuration}

Bore x Stroke: ${this.bore}mm x ${this.stroke}mm

Displacement: ${displacement}cc (${(displacement / 1000).toFixed(1)}L)

Fuel Type: ${this.fuelType.toUpperCase()} | Fuel System: ${this.fuelSystem.toUpperCase()}
Induction: ${inductionDisplay}
Max RPM: ${realisticMaxRpm}RPM
Simulated BMEP: ${peakBmep} bar

Valves per Cylinder: ${this.valveCountPerCylinder}
Camshaft Preset: ${this.camshaftPreset.toUpperCase()}

Engine Weight: ${this.getWeight()}KG
Engine Reliability: ${this.getReliability()}%

Peak Torque: ${peakTorque}Nm @ ${peakTorqueRpm}RPM
Peak Power: ${peakPowerHp}HP @ ${realisticMaxRpm} RPM
        `)
    }
}

export { Engine }