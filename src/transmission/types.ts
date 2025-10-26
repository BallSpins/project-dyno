export interface ITransmission {
    getDrivetrainLossMultiplier(): number
    getTransmission(): void
    getWeight(): number
}

export enum TransmissionType {
    MANUAL = 'manual',
    AUTOMATIC = 'automatic',
    DUAL_CLUTCH = 'dual clutch'
}