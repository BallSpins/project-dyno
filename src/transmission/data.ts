import { TransmissionType } from "./types";

export const DRIVETRAIN_LOSS_MAP = {
    [TransmissionType.MANUAL]: {
        losses: 0.90,
        baseWeight: 40,
        weightPerSpeed: 5
    },
    [TransmissionType.AUTOMATIC]: {
        losses: 0.82,
        baseWeight: 80,
        weightPerSpeed: 4
    },
    [TransmissionType.DUAL_CLUTCH]: {
        losses: 0.94,
        baseWeight: 70,
        weightPerSpeed: 6
    },
}