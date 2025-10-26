import { 
    IBody, BodyMaterial, Airbags, PassiveSafety 
} from "./types";

import { 
    W_S_BODY_MATERIAL_MAP, W_S_AIRBAGS_MAP, W_S_PASSIVE_SAFETY_MAP
} from "./data";

class Body implements IBody {
    private bodyMaterial: BodyMaterial
    private airbags: Airbags
    private passiveSafety: PassiveSafety

    constructor(
        bodyMaterial: BodyMaterial = BodyMaterial.STEEL,
        airbags: Airbags = Airbags.NONE,
        passiveSafety: PassiveSafety = PassiveSafety.NONE
    ) {
        this.bodyMaterial = bodyMaterial
        this.airbags = airbags
        this.passiveSafety = passiveSafety
    }

    getWeight(): number {
        return W_S_BODY_MATERIAL_MAP[this.bodyMaterial].weight + W_S_AIRBAGS_MAP[this.airbags].weight + W_S_PASSIVE_SAFETY_MAP[this.passiveSafety].weight
    }

    getSafety(): number {
        return W_S_BODY_MATERIAL_MAP[this.bodyMaterial].safety + W_S_AIRBAGS_MAP[this.airbags].safety + W_S_PASSIVE_SAFETY_MAP[this.passiveSafety].safety
    }

    getBody(): void {
        console.log(`
Car Body Material: ${this.bodyMaterial}\n
Car Airbags: ${this.airbags}\n
Car Passive Safety: ${this.passiveSafety}\n\n
Car Weight: ${this.getWeight()}
Car NCAP Safety Rating: ${this.getSafety()}
        `)
    }
}

export { Body }
