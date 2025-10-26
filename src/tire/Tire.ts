import { TIRE_COMPOUND_DATA, TIRE_SIZE_FACTORS } from "./data";
import { ITire, TireCompound } from "./types";

class Tire implements ITire {
    private compound: TireCompound
    private widthMm: number // Lebar tapak ban (misal: 255)
    private diameterInches: number // Diameter velg (misal: 18)

    constructor(
        compound: TireCompound = TireCompound.STANDARD,
        widthMm = 205,
        diameterInches = 16
    ) {
        this.compound = compound
        this.widthMm = widthMm
        this.diameterInches = diameterInches
    }

    public getCompound(): TireCompound {
        return this.compound
    }

    public getWeight(): number {
        const compoundData = TIRE_COMPOUND_DATA[this.compound]
        
        let totalWeight = compoundData.baseWeightKg;

        // 1. Tambahkan bobot berdasarkan Lebar
        const widthDifference = (this.widthMm - 200) / 10; // Hitung selisih dari 200mm
        totalWeight += widthDifference * TIRE_SIZE_FACTORS.weightPer10MmWidth;
        
        // 2. Tambahkan bobot berdasarkan Diameter (Velg besar = Ban besar/berat)
        const diameterDifference = this.diameterInches - 16; // Hitung selisih dari 16 inci
        totalWeight += diameterDifference * TIRE_SIZE_FACTORS.weightPerInchDiameter;

        return parseFloat(Math.max(1.0, totalWeight).toFixed(1)); // Minimal 1kg
    }

    public getTractionScore(): number {
        const compoundData = TIRE_COMPOUND_DATA[this.compound]
        
        let score = compoundData.tractionScore;

        // 1. Tingkatkan skor berdasarkan Lebar (Traksi bertambah seiring lebar)
        const widthDifference = (this.widthMm - 200) / 10;
        score += widthDifference * TIRE_SIZE_FACTORS.tractionPer10MmWidth;
        
        // Batasi skor antara 0.0 dan 5.0
        return parseFloat(Math.max(0.0, Math.min(5.0, score)).toFixed(2));
    }

    public getDurabilityFactor(): number {
        return TIRE_COMPOUND_DATA[this.compound].durabilityFactor;
    }

    public displayTireSpecs(): void {
        console.log(`
Tire Compound: ${this.compound.toUpperCase()}
Tire Size: ${this.widthMm}mm / ${this.diameterInches} inches
Tire Weight (per unit): ${this.getWeight()}KG
Traction Score: ${this.getTractionScore()} (0.0 - 5.0)
Durability Factor: ${this.getDurabilityFactor()}
        `);
    }
}

export { Tire }