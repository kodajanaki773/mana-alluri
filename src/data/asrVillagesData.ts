import type { InfrastructureCategory } from "./villageInfrastructure";
import { alluriMandals } from "./alluriMandals";

export interface DemoInfrastructure {
  summary: string;
  teluguSummary: string;
  details: {
    label: string;
    teluguLabel: string;
    value: string;
    teluguValue: string;
  }[];
}

export interface AsrVillageRecord {
  id: string;
  mandal: { en: string; te: string };
  gpName: { en: string; te: string };
  gpCode: string;
  villageName: { en: string; te: string };
  villageCode: string;
  secretaryName: string;
  secretaryPhone: string | null;
  infrastructure: Record<Exclude<InfrastructureCategory, "centres">, DemoInfrastructure>;
}

const demoInfrastructure = (sampleNumber: number): AsrVillageRecord["infrastructure"] => ({
  water: {
    summary: `DEMO ONLY · ${sampleNumber + 1} sample water sources`,
    teluguSummary: `నమూనా మాత్రమే · ${sampleNumber + 1} ఊహాత్మక నీటి వనరులు`,
    details: [
      { label: "Water access", teluguLabel: "నీటి సౌకర్యం", value: `Fictional demo scenario ${sampleNumber + 1}; not a real village statistic.`, teluguValue: `కల్పిత నమూనా ${sampleNumber + 1}; నిజమైన గ్రామ గణాంకం కాదు.` },
      { label: "Official source", teluguLabel: "అధికారిక మూలం", value: "No verified source supplied.", teluguValue: "ధృవీకరించిన మూలం అందించలేదు." },
    ],
  },
  roads: {
    summary: `DEMO ONLY · ${sampleNumber + 2} km sample route`,
    teluguSummary: `నమూనా మాత్రమే · ${sampleNumber + 2} కి.మీ. ఊహాత్మక రహదారి`,
    details: [
      { label: "Road access", teluguLabel: "రహదారి సౌకర్యం", value: `Fictional demo scenario ${sampleNumber + 2}; not a real village statistic.`, teluguValue: `కల్పిత నమూనా ${sampleNumber + 2}; నిజమైన గ్రామ గణాంకం కాదు.` },
      { label: "Official source", teluguLabel: "అధికారిక మూలం", value: "No verified source supplied.", teluguValue: "ధృవీకరించిన మూలం అందించలేదు." },
    ],
  },
  electricity: {
    summary: `DEMO ONLY · ${sampleNumber + 10} sample street lights`,
    teluguSummary: `నమూనా మాత్రమే · ${sampleNumber + 10} ఊహాత్మక వీధి దీపాలు`,
    details: [
      { label: "Electricity", teluguLabel: "విద్యుత్", value: `Fictional demo scenario ${sampleNumber + 10}; not a real village statistic.`, teluguValue: `కల్పిత నమూనా ${sampleNumber + 10}; నిజమైన గ్రామ గణాంకం కాదు.` },
      { label: "Official source", teluguLabel: "అధికారిక మూలం", value: "No verified source supplied.", teluguValue: "ధృవీకరించిన మూలం అందించలేదు." },
    ],
  },
  schools: {
    summary: `DEMO ONLY · ${sampleNumber + 1} sample school`,
    teluguSummary: `నమూనా మాత్రమే · ${sampleNumber + 1} ఊహాత్మక పాఠశాల`,
    details: [
      { label: "Education", teluguLabel: "విద్య", value: `Fictional demo scenario ${sampleNumber + 1}; not a real village statistic.`, teluguValue: `కల్పిత నమూనా ${sampleNumber + 1}; నిజమైన గ్రామ గణాంకం కాదు.` },
      { label: "Official source", teluguLabel: "అధికారిక మూలం", value: "No verified source supplied.", teluguValue: "ధృవీకరించిన మూలం అందించలేదు." },
    ],
  },
  health: {
    summary: "DEMO ONLY · sample PHC information",
    teluguSummary: "నమూనా మాత్రమే · ఊహాత్మక PHC సమాచారం",
    details: [
      { label: "Health / PHC", teluguLabel: "ఆరోగ్యం / PHC", value: `Fictional demo scenario ${sampleNumber + 1}; no real PHC or distance is claimed.`, teluguValue: `కల్పిత నమూనా ${sampleNumber + 1}; నిజమైన PHC లేదా దూరాన్ని సూచించడం లేదు.` },
      { label: "Official source", teluguLabel: "అధికారిక మూలం", value: "No verified source supplied.", teluguValue: "ధృవీకరించిన మూలం అందించలేదు." },
    ],
  },
  sanitation: {
    summary: `DEMO ONLY · ${sampleNumber + 1} sample collection route`,
    teluguSummary: `నమూనా మాత్రమే · ${sampleNumber + 1} ఊహాత్మక సేకరణ మార్గం`,
    details: [
      { label: "Sanitation", teluguLabel: "పరిశుభ్రత", value: `Fictional demo scenario ${sampleNumber + 1}; not a real village statistic.`, teluguValue: `కల్పిత నమూనా ${sampleNumber + 1}; నిజమైన గ్రామ గణాంకం కాదు.` },
      { label: "Official source", teluguLabel: "అధికారిక మూలం", value: "No verified source supplied.", teluguValue: "ధృవీకరించిన మూలం అందించలేదు." },
    ],
  },
});

export const asrMandals = alluriMandals.map(({ name, teluguName }) => ({
  en: name,
  te: teluguName,
}));

export const asrVillagesData: AsrVillageRecord[] = asrMandals.flatMap((mandal, mandalIndex) =>
  [1, 2].map((sampleNumber) => {
    const suffix = String(mandalIndex + 1).padStart(2, "0");
    const villageSuffix = String(sampleNumber).padStart(2, "0");
    const sequence = `${suffix}-${villageSuffix}`;
    return {
      id: `demo-village-${sequence}`,
      mandal,
      gpName: {
        en: `Demo Gram Panchayat ${suffix} (fictional)`,
        te: `డెమో గ్రామ పంచాయతీ ${suffix} (కల్పితం)`,
      },
      gpCode: `DEMO-GP-${sequence}`,
      villageName: {
        en: `Demo Village ${sequence} (fictional)`,
        te: `డెమో గ్రామం ${sequence} (కల్పితం)`,
      },
      villageCode: `DEMO-VILL-${sequence}`,
      secretaryName: "Fictional demo contact — no real officer",
      secretaryPhone: null,
      infrastructure: demoInfrastructure(mandalIndex * 2 + sampleNumber),
    };
  }),
);

export const demoVillageStatus = "DEMO DATA ONLY — fictional entries; not an official LGD directory.";
