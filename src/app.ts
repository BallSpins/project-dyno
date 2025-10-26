// src/app.ts
// Pastikan file ini berada di luar folder 'engine' dan bisa mengakses './engine'

import { 
    Engine, EngineConfiguration, FuelType, FuelSystem, ForcedInductionType,
    ValveCountPerCylinder, CamshaftPreset, TurboPreset, 
    BlockMaterial,
    HeadMaterial,
    ComponentTier,
    FuelMixture,
    ManifoldType
} from './engine' 

import {
    Body, BodyMaterial, Airbags, PassiveSafety
} from './body'

import {
    Transmission, TransmissionType
} from './transmission'
import { Tire, TireCompound } from './tire'

const racePetrol = new Engine(
    'Engine i3',
    3,
    EngineConfiguration.INLINE,
    60,
    97.25,
    FuelType.PETROL,
    FuelSystem.INJECTION,
    8500,
    ValveCountPerCylinder.THREE,
    CamshaftPreset.BALANCED_ROAD,
    ForcedInductionType.NONE,
    TurboPreset.FUEL_ECONOMY,
    BlockMaterial.CAST_IRON,
    HeadMaterial.CAST_IRON,
    ComponentTier.STANDARD,
    ComponentTier.STANDARD,
    ComponentTier.STANDARD,
    FuelMixture.NORMAL,
    ManifoldType.CAST,
    ManifoldType.CAST
)

racePetrol.engineStart()

// Contoh body:
const raceBody = new Body(
    BodyMaterial.FIBERGLASS,
    Airbags.FRONT,
    PassiveSafety.DEFAULT
)

raceBody.getBody()

const raceTransmission = new Transmission(
    TransmissionType.MANUAL,
    4,
    3.8
)

raceTransmission.getTransmission()

const raceTire = new Tire(
    TireCompound.STANDARD,
    280,
    16
)

raceTire.displayTireSpecs()

const HP_TO_WATT = 745.7;
const AIR_DENSITY = 1.225; // Kerapatan udara standar di permukaan laut (kg/m^3)
const COEF_OF_DRAG = 0.32; // Cd (Asumsi Body Fiberglass/Coupe Ringan)
const FRONTAL_AREA = 2.0;  // Area proyeksi depan (m^2)
const MS_TO_KPH = 3.6;     // Meter/detik ke Kilometer/jam
const BASE_ACCEL_CONST = 105; // Konstanta Akselerasi Empiris

const tireObject = raceTire; 

// ----------------------------------------------------
// A. PERHITUNGAN TENAGA (POWER)
// ----------------------------------------------------
const engineHp = racePetrol.getPeakPowerHp()
const drivetrainLossMultiplier = raceTransmission.getDrivetrainLossMultiplier()

// Power Ke Roda (WHP) = BHP * (1 - Drivetrain Loss)
const wheelHp = engineHp * drivetrainLossMultiplier


// ----------------------------------------------------
// B. PERHITUNGAN TORSI RODA MAKSIMAL
// ----------------------------------------------------
const peakTorqueNm = racePetrol.getPeakTorqueNm()
const finalDriveRatio = raceTransmission.getFinalDriveRatio()
const gearRatio1 = 3.5  ; // Asumsi Rasio Gigi Pertama yang konservatif untuk Automatic
const totalGearRatio = gearRatio1 * finalDriveRatio // KOREKSI: Gunakan FDR yang benar

// Torsi Roda = Torsi Mesin * (Rasio Gigi Pertama * FDR) * Efisiensi Transmisi
// Kita asumsikan rasio gigi pertama yang sangat agresif (misal: 2.92 * 4.1 = 11.97)
const wheelTorqueNm = peakTorqueNm * totalGearRatio * drivetrainLossMultiplier


// ----------------------------------------------------
// C. PERHITUNGAN TOTAL BOBOT (CURB WEIGHT)
// ----------------------------------------------------
const engineWeight = racePetrol.getWeight()
const transmissionWeight = raceTransmission.getWeight()
const bodyWeight = raceBody.getWeight() // 520 kg dari output

// Total bobot dari 4 ban (asumsi semua ban sama)
const totalTireWeight = tireObject.getWeight() * 4 

// Berat Lain-lain: Sasis, suspensi, bahan bakar, cairan, kursi, pengemudi (diasumsikan 150 kg)
const miscellaneousWeight = 150 

const totalCurbWeight = engineWeight + transmissionWeight + bodyWeight + totalTireWeight + miscellaneousWeight

// ----------------------------------------------------
// D. PERHITUNGAN PERFORMA AKHIR
// ----------------------------------------------------

const whpPerTon = wheelHp / (totalCurbWeight / 1000);
const tractionScore = tireObject.getTractionScore(); 

// --- 1. KECEPATAN PUNCAK (TOP SPEED) ---
const wheelPowerWatt = wheelHp * HP_TO_WATT;
const V3 = (2 * wheelPowerWatt) / (AIR_DENSITY * COEF_OF_DRAG * FRONTAL_AREA);
const velocityMs = Math.pow(V3, 1/3); 
const peakSpeedKph = velocityMs * MS_TO_KPH;
const finalSpeedKph = peakSpeedKph * 0.98; // Penalti Rolling Resistance

// --- 2. WAKTU AKSELERASI (0-100 km/jam) ---
const tractionMultiplier = tractionScore / 5.0; // Normalisasi Traksi (0.0 - 1.0)

let accelerationTime = (BASE_ACCEL_CONST / Math.sqrt(whpPerTon));
// accelerationTime = Math.min(3.95, accelerationTime);
// accelerationTime = Math.max(2.1, 105 / Math.sqrt(whpPerTon));

// Traksi rendah (ban standar) akan memperlambat waktu secara signifikan
accelerationTime /= tractionMultiplier;

accelerationTime = accelerationTime * 0.62;

// Batasan Fisika: Minimal 2.0 detik
accelerationTime = Math.max(2.0, accelerationTime);

// ----------------------------------------------------
// D. OUTPUT RINGKASAN KENDARAAN FINAL
// ----------------------------------------------------
console.log(`

======================================
         🏁 VEHICLE SUMMARY 🏁
======================================
--- WEIGHT BREAKDOWN ---
Engine Weight:       ${engineWeight.toFixed(1)} KG
Transmission Weight: ${transmissionWeight.toFixed(1)} KG
Tire/Wheels Weight:  ${totalTireWeight.toFixed(1)} KG (4x ${tireObject.getWeight().toFixed(1)}kg)
Body/Chassis Weight: ${bodyWeight.toFixed(1)} KG
Total Curb Weight:   ${totalCurbWeight.toFixed(1)} KG

--- PERFORMANCE METRICS ---
Engine Power (BHP):  ${engineHp.toFixed(2)} HP
Power to Wheels (WHP): ${wheelHp.toFixed(2)} HP
Peak Wheel Torque:   ${wheelTorqueNm.toFixed(0)} Nm (Approx. 1st Gear)
Traction Score:      ${tireObject.getTractionScore()} (Max Grip)
Power-to-Weight Ratio: ${(wheelHp / (totalCurbWeight / 1000)).toFixed(2)} HP/ton

Estimated 0-100 km/h: ${accelerationTime.toFixed(2)} seconds 
Peak Speed (Theoretical): ${finalSpeedKph.toFixed(0)} KPH
======================================
`)