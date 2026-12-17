import type { GrievanceSubmission } from "../services/grievanceService";

export type InfrastructureCategory = "water" | "roads" | "electricity" | "schools" | "health" | "sanitation" | "centres";

export interface InfrastructureDetail {
  label: string;
  teluguLabel: string;
  value: string;
  teluguValue: string;
}

export interface InfrastructureCardData {
  id: InfrastructureCategory;
  reportCategory: GrievanceSubmission["category"];
  summary: string;
  teluguSummary: string;
  details: InfrastructureDetail[];
}

export const villageDashboardLocations = [
  { mandal: "Paderu", village: "Paderu" },
  { mandal: "Araku Valley", village: "Araku" },
  { mandal: "Munchingiputtu", village: "Munchingiputtu" },
  { mandal: "Chinthapalli", village: "Chintapalli" },
  { mandal: "Rampachodavaram", village: "Rampachodavaram" },
  { mandal: "Kunavaram", village: "Kunavaram" },
  { mandal: "Vararamachandrapuram", village: "Vararamachandrapuram" },
] as const;

export const villageInfrastructureCards: InfrastructureCardData[] = [
  {
    id: "water",
    reportCategory: "Water",
    summary: "Active · 2 overhead tanks · 14 handpumps",
    teluguSummary: "పనిచేస్తున్నాయి · 2 ఓవర్‌హెడ్ ట్యాంకులు · 14 చేతి పంపులు",
    details: [
      { label: "Supply schedule", teluguLabel: "నీటి సరఫరా సమయం", value: "Morning 6–8 AM; evening 5–7 PM", teluguValue: "ఉదయం 6–8; సాయంత్రం 5–7" },
      { label: "Jal Jeevan Mission coverage", teluguLabel: "జల్ జీవన్ మిషన్ కనెక్షన్లు", value: "88% of households", teluguValue: "88% ఇళ్లకు" },
      { label: "Water quality test", teluguLabel: "నీటి నాణ్యత పరీక్ష", value: "Safe (as stated in supplied information)", teluguValue: "సురక్షితం (అందించిన సమాచారంలో పేర్కొన్నది)" },
      { label: "RWS contact", teluguLabel: "RWS సంప్రదింపు", value: "Contact number not provided", teluguValue: "సంప్రదింపు నంబరు ఇవ్వలేదు" },
    ],
  },
  {
    id: "roads",
    reportCategory: "Roads",
    summary: "Good · 12.5 km CC and BT roads",
    teluguSummary: "బాగుంది · 12.5 కి.మీ. CC మరియు BT రహదారులు",
    details: [
      { label: "Mandal HQ connectivity", teluguLabel: "మండల కేంద్రానికి అనుసంధానం", value: "Main-road connectivity details not provided", teluguValue: "ప్రధాన రహదారి వివరాలు ఇవ్వలేదు" },
      { label: "Internal roads", teluguLabel: "గ్రామ అంతర్గత రహదారులు", value: "12.5 km CC and BT (as stated in supplied information)", teluguValue: "12.5 కి.మీ. CC మరియు BT (అందించిన సమాచారంలో పేర్కొన్నది)" },
      { label: "PMGSY / culvert works", teluguLabel: "PMGSY / కల్వర్టు పనులు", value: "Current work status not provided", teluguValue: "ప్రస్తుత పనుల స్థితి ఇవ్వలేదు" },
      { label: "R&B / Panchayat Raj AE", teluguLabel: "R&B / పంచాయతీరాజ్ AE", value: "Officer contact not provided", teluguValue: "అధికారి సంప్రదింపు ఇవ్వలేదు" },
    ],
  },
  {
    id: "electricity",
    reportCategory: "Electricity",
    summary: "24x7 supply · 185 street lights",
    teluguSummary: "24x7 విద్యుత్ · 185 వీధి దీపాలు",
    details: [
      { label: "Domestic supply", teluguLabel: "గృహ విద్యుత్ సరఫరా", value: "24x7 (as stated in supplied information)", teluguValue: "24x7 (అందించిన సమాచారంలో పేర్కొన్నది)" },
      { label: "Agricultural supply", teluguLabel: "వ్యవసాయ విద్యుత్ సరఫరా", value: "Schedule not provided", teluguValue: "సరఫరా సమయం ఇవ్వలేదు" },
      { label: "Transformers", teluguLabel: "ట్రాన్స్‌ఫార్మర్లు", value: "Count not provided", teluguValue: "సంఖ్య ఇవ్వలేదు" },
      { label: "Street / solar lights", teluguLabel: "వీధి / సోలార్ దీపాలు", value: "185 active (as stated); solar-light status not provided", teluguValue: "185 పనిచేస్తున్నట్లు పేర్కొన్నారు; సోలార్ దీపాల స్థితి ఇవ్వలేదు" },
      { label: "APEPDCL / lineman helpline", teluguLabel: "APEPDCL / లైన్‌మన్ హెల్ప్‌లైన్", value: "Contact number not provided", teluguValue: "సంప్రదింపు నంబరు ఇవ్వలేదు" },
    ],
  },
  {
    id: "schools",
    reportCategory: "Education",
    summary: "3 schools · 94% attendance",
    teluguSummary: "3 పాఠశాలలు · 94% హాజరు",
    details: [
      { label: "Institutions", teluguLabel: "విద్యాసంస్థలు", value: "MPPS, ZPHS and Anganwadi centres (as stated)", teluguValue: "MPPS, ZPHS మరియు అంగన్‌వాడీ కేంద్రాలు (అందించిన సమాచారం)" },
      { label: "Attendance", teluguLabel: "హాజరు", value: "94% (as stated in supplied information)", teluguValue: "94% (అందించిన సమాచారంలో పేర్కొన్నది)" },
      { label: "Enrolment / meal / drinking water", teluguLabel: "విద్యార్థులు / భోజనం / తాగునీరు", value: "Current figures and availability not provided", teluguValue: "ప్రస్తుత సంఖ్యలు, లభ్యత వివరాలు ఇవ్వలేదు" },
      { label: "Headmaster contact", teluguLabel: "ప్రధానోపాధ్యాయుల సంప్రదింపు", value: "Contact details not provided", teluguValue: "సంప్రదింపు వివరాలు ఇవ్వలేదు" },
    ],
  },
  {
    id: "health",
    reportCategory: "Health",
    summary: "Clinic listed · PHC stated to be 3 km away",
    teluguSummary: "క్లినిక్ ఉంది · PHC 3 కి.మీ. దూరంలో ఉన్నట్లు పేర్కొన్నారు",
    details: [
      { label: "Village health clinic", teluguLabel: "గ్రామ ఆరోగ్య క్లినిక్", value: "Dr. YSR Village Health Clinic (as stated); hours not provided", teluguValue: "డా. YSR గ్రామ ఆరోగ్య క్లినిక్ (అందించిన సమాచారం); సమయాలు ఇవ్వలేదు" },
      { label: "ANM / ASHA contacts", teluguLabel: "ANM / ASHA సంప్రదింపు", value: "Names and contact details not provided", teluguValue: "పేర్లు, సంప్రదింపు వివరాలు ఇవ్వలేదు" },
      { label: "Nearest PHC", teluguLabel: "సమీప PHC", value: "3 km (as stated in supplied information)", teluguValue: "3 కి.మీ. (అందించిన సమాచారంలో పేర్కొన్నది)" },
      { label: "Ambulance / medical camps", teluguLabel: "అంబులెన్స్ / వైద్య శిబిరాలు", value: "108 / 104 numbers supplied; availability and camp dates not provided", teluguValue: "108 / 104 నంబర్లు అందించారు; లభ్యత, శిబిర తేదీలు ఇవ్వలేదు" },
    ],
  },
  {
    id: "sanitation",
    reportCategory: "Sanitation",
    summary: "Daily door-to-door collection listed",
    teluguSummary: "రోజువారీ ఇంటింటి వ్యర్థాల సేకరణగా పేర్కొన్నారు",
    details: [
      { label: "CLAP / Green Ambassador collection", teluguLabel: "CLAP / గ్రీన్ అంబాసడర్ సేకరణ", value: "Daily (as stated); collection time not provided", teluguValue: "రోజువారీ (అందించిన సమాచారం); సమయం ఇవ్వలేదు" },
      { label: "Drainage cleaning", teluguLabel: "డ్రైనేజీ శుభ్రత", value: "Current status not provided", teluguValue: "ప్రస్తుత స్థితి ఇవ్వలేదు" },
      { label: "Public toilets", teluguLabel: "ప్రజా మరుగుదొడ్లు", value: "Maintenance status not provided", teluguValue: "నిర్వహణ స్థితి ఇవ్వలేదు" },
      { label: "Panchayat Secretary", teluguLabel: "పంచాయతీ కార్యదర్శి", value: "Contact details not provided", teluguValue: "సంప్రదింపు వివరాలు ఇవ్వలేదు" },
    ],
  },
  {
    id: "centres",
    reportCategory: "Other",
    summary: "Village Secretariat listed · 10 AM–5 PM",
    teluguSummary: "గ్రామ సచివాలయం · ఉదయం 10–సాయంత్రం 5",
    details: [
      { label: "Secretariat hours", teluguLabel: "సచివాలయ సమయాలు", value: "10 AM–5 PM (as stated in supplied information)", teluguValue: "ఉదయం 10–సాయంత్రం 5 (అందించిన సమాచారం)" },
      { label: "Digital services", teluguLabel: "డిజిటల్ సేవలు", value: "Ration card, pension, caste and income certificates (as stated)", teluguValue: "రేషన్ కార్డు, పింఛను, కుల మరియు ఆదాయ ధృవపత్రాలు (అందించిన సమాచారం)" },
      { label: "MeeSeva / CSC", teluguLabel: "మీ సేవ / CSC", value: "Centre location not provided", teluguValue: "కేంద్రం స్థానం ఇవ్వలేదు" },
      { label: "VRO / Panchayat Secretary", teluguLabel: "VRO / పంచాయతీ కార్యదర్శి", value: "Names and contact details not provided", teluguValue: "పేర్లు, సంప్రదింపు వివరాలు ఇవ్వలేదు" },
    ],
  },
];
