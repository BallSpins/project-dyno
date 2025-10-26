import {
    BodyMaterial, Airbags, PassiveSafety
} from './types'

export const W_S_BODY_MATERIAL_MAP = {
    [BodyMaterial.STEEL]: {
        weight: 900,
        safety: 0.6,
    },
    [BodyMaterial.STAINLESS_STEEL]: {
        weight: 980,
        safety: 1.4,
    },
    [BodyMaterial.DURABLE_STEEL]: {
        weight: 820,
        safety: 1.6,
    },
    [BodyMaterial.FIBERGLASS]: {
        weight: 580,
        safety: 0,
    },
    [BodyMaterial.ALUMINUM]: {
        weight: 740,
        safety: 1.1,
    }, 
    [BodyMaterial.CARBON]: {
        weight: 500,
        safety: 1.7
    }
}

export const W_S_AIRBAGS_MAP = {
    [Airbags.NONE]: {
        weight: 0,
        safety: 0
    },
    [Airbags.FRONT]: {
        weight: 10,
        safety: 1
    },
    [Airbags.FULL]: {
        weight: 20,
        safety: 1.5
    },
    [Airbags.ADVANCED]: {
        weight: 30,
        safety: 1.9
    }
}

export const W_S_PASSIVE_SAFETY_MAP = {
    [PassiveSafety.NONE]: {
        weight: 0,
        safety: 0
    },
    [PassiveSafety.DEFAULT]: {
        weight: 100,
        safety: 0.2
    },
    [PassiveSafety.FULL]: {
        weight: 200,
        safety: 0.5
    }
}