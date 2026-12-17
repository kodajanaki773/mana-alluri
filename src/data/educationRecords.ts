export type EducationCategory = "schools" | "colleges" | "hostels";

export interface InstitutionRecord {
  id: string;
  category: EducationCategory;
  name: string;
  teluguName: string;
  type: string;
  teluguType: string;
  mandal: string;
  location: string;
  details: string[];
  teluguDetails: string[];
}

export interface ScholarshipRecord {
  id: string;
  name: string;
  teluguName: string;
  benefit: string;
  teluguBenefit: string;
  eligibility: string;
  teluguEligibility: string;
  sourceName: string;
  teluguSourceName: string;
  sourceUrl: string;
  additionalSource?: { name: string; url: string; teluguName: string };
  mandals: string[];
  providedDate: string;
}

export const educationMandalOptions = [
  "Paderu",
  "Araku Valley",
  "Rampachodavaram",
  "Chinthapalli",
  "Munchingiputtu",
  "Kunavaram",
] as const;

export const educationInstitutions: InstitutionRecord[] = [
  {
    id: "aptwr-paderu",
    category: "schools",
    name: "AP Tribal Welfare Residential School (APTWR), Paderu",
    teluguName: "ఏపీ గిరిజన సంక్షేమ రెసిడెన్షియల్ పాఠశాల (APTWR), పాడేరు",
    type: "Residential High School",
    teluguType: "రెసిడెన్షియల్ హై స్కూల్",
    mandal: "Paderu",
    location: "Paderu, Alluri Sitharama Raju District",
    details: ["Medium: English and Telugu"],
    teluguDetails: ["బోధనా మాధ్యమం: ఇంగ్లీష్ మరియు తెలుగు"],
  },
  {
    id: "zphs-araku",
    category: "schools",
    name: "ZPHS (Zilla Parishad High School), Araku Valley",
    teluguName: "జిల్లా పరిషత్ ఉన్నత పాఠశాల, అరకులోయ",
    type: "Government High School",
    teluguType: "ప్రభుత్వ ఉన్నత పాఠశాల",
    mandal: "Araku Valley",
    location: "Araku Valley, Alluri Sitharama Raju District",
    details: ["Medium: Telugu and English"],
    teluguDetails: ["బోధనా మాధ్యమం: తెలుగు మరియు ఇంగ్లీష్"],
  },
  {
    id: "kgbv-chinthapalli",
    category: "schools",
    name: "KGBV (Kasturba Gandhi Balika Vidyalaya), Chintapalli",
    teluguName: "కస్తూర్బా గాంధీ బాలికా విద్యాలయం (KGBV), చింతపల్లి",
    type: "Girls Residential School",
    teluguType: "బాలికల రెసిడెన్షియల్ పాఠశాల",
    mandal: "Chinthapalli",
    location: "Chintapalli, Alluri Sitharama Raju District",
    details: ["Medium: English"],
    teluguDetails: ["బోధనా మాధ్యమం: ఇంగ్లీష్"],
  },
  {
    id: "emrs-rampachodavaram",
    category: "schools",
    name: "Ekalavya Model Residential School (EMRS), Rampachodavaram",
    teluguName: "ఏకలవ్య మోడల్ రెసిడెన్షియల్ స్కూల్ (EMRS), రంపచోడవరం",
    type: "Central Tribal School (CBSE)",
    teluguType: "కేంద్ర గిరిజన పాఠశాల (CBSE)",
    mandal: "Rampachodavaram",
    location: "Rampachodavaram, Alluri Sitharama Raju District",
    details: ["Medium: English"],
    teluguDetails: ["బోధనా మాధ్యమం: ఇంగ్లీష్"],
  },
  {
    id: "degree-college-paderu",
    category: "colleges",
    name: "Government Degree College, Paderu",
    teluguName: "ప్రభుత్వ డిగ్రీ కళాశాల, పాడేరు",
    type: "Government Degree College",
    teluguType: "ప్రభుత్వ డిగ్రీ కళాశాల",
    mandal: "Paderu",
    location: "Paderu, Alluri Sitharama Raju District",
    details: ["Courses: B.A., B.Com, B.Sc", "Affiliation: Andhra University"],
    teluguDetails: ["కోర్సులు: B.A., B.Com, B.Sc", "అనుబంధం: ఆంధ్ర విశ్వవిద్యాలయం"],
  },
  {
    id: "junior-college-rampachodavaram",
    category: "colleges",
    name: "Government Junior College, Rampachodavaram",
    teluguName: "ప్రభుత్వ జూనియర్ కళాశాల, రంపచోడవరం",
    type: "Government Junior College",
    teluguType: "ప్రభుత్వ జూనియర్ కళాశాల",
    mandal: "Rampachodavaram",
    location: "Rampachodavaram, Alluri Sitharama Raju District",
    details: ["Groups: MPC, BiPC, CEC, HEC"],
    teluguDetails: ["గ్రూపులు: MPC, BiPC, CEC, HEC"],
  },
  {
    id: "polytechnic-paderu",
    category: "colleges",
    name: "Government Polytechnic College, Paderu",
    teluguName: "ప్రభుత్వ పాలిటెక్నిక్ కళాశాల, పాడేరు",
    type: "Government Polytechnic College",
    teluguType: "ప్రభుత్వ పాలిటెక్నిక్ కళాశాల",
    mandal: "Paderu",
    location: "Paderu, Alluri Sitharama Raju District",
    details: ["Courses: Diploma in Civil, EEE, Mechanical"],
    teluguDetails: ["కోర్సులు: సివిల్, EEE, మెకానికల్ డిప్లొమా"],
  },
  {
    id: "tribal-post-matric-hostel-paderu",
    category: "hostels",
    name: "Tribal Welfare Post-Matric Boys Hostel, Paderu",
    teluguName: "గిరిజన సంక్షేమ పోస్ట్-మెట్రిక్ బాలుర వసతిగృహం, పాడేరు",
    type: "Post-Matric Boys Hostel",
    teluguType: "పోస్ట్-మెట్రిక్ బాలుర వసతిగృహం",
    mandal: "Paderu",
    location: "Paderu, Alluri Sitharama Raju District",
    details: ["Capacity: 150 students", "Facilities: Free food, accommodation and study material"],
    teluguDetails: ["సామర్థ్యం: 150 మంది విద్యార్థులు", "సదుపాయాలు: ఉచిత భోజనం, వసతి మరియు చదువు సామగ్రి"],
  },
  {
    id: "social-welfare-girls-hostel-kunavaram",
    category: "hostels",
    name: "Social Welfare Girls Hostel, Kunavaram",
    teluguName: "సాంఘిక సంక్షేమ బాలికల వసతిగృహం, కూనవరం",
    type: "Girls Hostel",
    teluguType: "బాలికల వసతిగృహం",
    mandal: "Kunavaram",
    location: "Kunavaram, Alluri Sitharama Raju District",
    details: ["Capacity: 100 students", "Facilities: Free boarding, security and health checkups"],
    teluguDetails: ["సామర్థ్యం: 100 మంది విద్యార్థులు", "సదుపాయాలు: ఉచిత భోజన వసతి, భద్రత మరియు ఆరోగ్య పరీక్షలు"],
  },
  {
    id: "aptwr-ashram-munchingiputtu",
    category: "hostels",
    name: "APTWR Ashram School & Hostel, Munchingiputtu",
    teluguName: "APTWR ఆశ్రమ పాఠశాల మరియు వసతిగృహం, ముంచంగిపుట్టు",
    type: "Ashram School & Hostel",
    teluguType: "ఆశ్రమ పాఠశాల మరియు వసతిగృహం",
    mandal: "Munchingiputtu",
    location: "Munchingiputtu, Alluri Sitharama Raju District",
    details: ["Grades: Class 3 to 10"],
    teluguDetails: ["తరగతులు: 3వ తరగతి నుండి 10వ తరగతి వరకు"],
  },
];

const allMandals = [...educationMandalOptions];

export const educationScholarships: ScholarshipRecord[] = [
  {
    id: "jagananna-vidya-deevena",
    name: "Jagananna Vidya Deevena (RTF - Fee Reimbursement)",
    teluguName: "జగనన్న విద్యా దీవెన (RTF - ఫీజు రీయింబర్స్‌మెంట్)",
    benefit: "100% tuition fee reimbursement, paid directly to the mother's account.",
    teluguBenefit: "100% ట్యూషన్ ఫీజు రీయింబర్స్‌మెంట్ తల్లి ఖాతాకు నేరుగా చెల్లింపు.",
    eligibility: "ST, SC, BC, EBC and Minority students in Polytechnic, ITI, Degree, Engineering or Medicine; annual family income below ₹2.5 lakh.",
    teluguEligibility: "పాలిటెక్నిక్, ITI, డిగ్రీ, ఇంజినీరింగ్ లేదా మెడిసిన్ చదివే ST, SC, BC, EBC మరియు మైనారిటీ విద్యార్థులు; కుటుంబ వార్షిక ఆదాయం ₹2.5 లక్షల కంటే తక్కువ.",
    sourceName: "Jnanabhumi Portal",
    teluguSourceName: "జ్ఞానభూమి పోర్టల్",
    sourceUrl: "https://jnanabhumi.ap.gov.in/",
    mandals: allMandals,
    providedDate: "Dec 2026",
  },
  {
    id: "jagananna-vasathi-deevena",
    name: "Jagananna Vasathi Deevena (MTF - Hostel & Mess Charges)",
    teluguName: "జగనన్న వసతి దీవెన (MTF - వసతి మరియు భోజన ఖర్చులు)",
    benefit: "₹10,000 (ITI), ₹15,000 (Polytechnic), ₹20,000 (Degree and above) per year in two installments.",
    teluguBenefit: "సంవత్సరానికి రెండు విడతల్లో ₹10,000 (ITI), ₹15,000 (పాలిటెక్నిక్), ₹20,000 (డిగ్రీ మరియు పై చదువులు).",
    eligibility: "Students enrolled in higher education courses from eligible low-income families in ASR District.",
    teluguEligibility: "అర్హత గల తక్కువ ఆదాయ కుటుంబాల నుంచి ASR జిల్లాలో ఉన్నత విద్యా కోర్సుల్లో చేరిన విద్యార్థులు.",
    sourceName: "AP Tribal & Social Welfare Department",
    teluguSourceName: "ఆంధ్రప్రదేశ్ గిరిజన మరియు సాంఘిక సంక్షేమ శాఖ",
    sourceUrl: "https://jnanabhumi.ap.gov.in/",
    mandals: allMandals,
    providedDate: "Dec 2026",
  },
  {
    id: "st-pre-post-matric",
    name: "Pre-Matric & Post-Matric ST Scholarships",
    teluguName: "ప్రీ-మెట్రిక్ మరియు పోస్ట్-మెట్రిక్ ST స్కాలర్‌షిప్‌లు",
    benefit: "Monthly maintenance allowance and book grant for eligible Class 9–10 and post-matric tribal students.",
    teluguBenefit: "అర్హులైన 9–10 తరగతుల మరియు పోస్ట్-మెట్రిక్ గిరిజన విద్యార్థులకు నెలవారీ నిర్వహణ భత్యం మరియు పుస్తకాల గ్రాంటు.",
    eligibility: "Scheduled Tribe students of ASR District with at least 75% attendance.",
    teluguEligibility: "కనీసం 75% హాజరు ఉన్న ASR జిల్లా షెడ్యూల్డ్ తెగల విద్యార్థులు.",
    sourceName: "National Scholarship Portal and Jnanabhumi",
    teluguSourceName: "నేషనల్ స్కాలర్‌షిప్ పోర్టల్ మరియు జ్ఞానభూమి",
    sourceUrl: "https://scholarships.gov.in/",
    additionalSource: {
      name: "Jnanabhumi",
      teluguName: "జ్ఞానభూమి",
      url: "https://jnanabhumi.ap.gov.in/",
    },
    mandals: allMandals,
    providedDate: "Dec 2026",
  },
  {
    id: "ambedkar-overseas-vidya-nidhi",
    name: "Ambedkar Overseas Vidya Nidhi",
    teluguName: "అంబేద్కర్ ఓవర్సీస్ విద్యా నిధి",
    benefit: "Financial assistance of up to ₹15 lakh for higher studies abroad.",
    teluguBenefit: "విదేశాల్లో ఉన్నత విద్య కోసం ₹15 లక్షల వరకు ఆర్థిక సహాయం.",
    eligibility: "ST/SC graduates with at least 60% marks and valid GRE, IELTS or TOEFL scores.",
    teluguEligibility: "కనీసం 60% మార్కులు మరియు చెల్లుబాటు అయ్యే GRE, IELTS లేదా TOEFL స్కోర్లు ఉన్న ST/SC గ్రాడ్యుయేట్లు.",
    sourceName: "AP Tribal Welfare Department",
    teluguSourceName: "ఆంధ్రప్రదేశ్ గిరిజన సంక్షేమ శాఖ",
    sourceUrl: "https://jnanabhumi.ap.gov.in/",
    mandals: allMandals,
    providedDate: "Dec 2026",
  },
];
