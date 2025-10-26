import { DRIVETRAIN_LOSS_MAP } from "./data";
import { ITransmission, TransmissionType } from "./types";

class Transmission implements ITransmission {
    private type: TransmissionType
    private finalDriveRatio: number
    private speedCount: number

    constructor(
        type: TransmissionType = TransmissionType.MANUAL,
        speedCount = 6,
        finalDriveRatio = 3.5
    ) {
        this.type = type
        this.finalDriveRatio = finalDriveRatio

        if (type === TransmissionType.AUTOMATIC) {
            this.speedCount = 6; 
        } else {
            this.speedCount = speedCount;
        }
    }

    getWeight(): number {
        const data = DRIVETRAIN_LOSS_MAP[this.type];
        
        // Bobot Total = Bobot Dasar + (Jumlah Gigi * Bobot per Gigi)
        let totalWeight = data.baseWeight + (this.speedCount * data.weightPerSpeed);
        
        // Contoh Penyesuaian Bobot Final Drive (Opsional: FDR yang lebih kuat/tinggi mungkin lebih berat)
        if (this.finalDriveRatio > 4.0) {
            totalWeight *= 1.05; // Sedikit lebih berat untuk FDR agresif
        }

        return parseFloat(totalWeight.toFixed(1));
    }

    public getDrivetrainLossMultiplier(): number {
        return DRIVETRAIN_LOSS_MAP[this.type].losses
    }

    public getGearCount(): number {
        return this.speedCount
    }

    public getTransmissionType(): TransmissionType {
        return this.type
    }
    
    public getFinalDriveRatio(): number {
        return this.finalDriveRatio
    }

    getTransmission(): void {
        const lossPercent = ((1 - this.getDrivetrainLossMultiplier()) * 100).toFixed(1);

        console.log(`
Transmission Type: ${this.type.toUpperCase()} (${this.speedCount} SPEED)
Transmission Weight: ${this.getWeight()}KG
Final Drive Ratio: ${this.finalDriveRatio}
Drivetrain Loss: ${lossPercent}%
        `)
    }
}

export { Transmission }