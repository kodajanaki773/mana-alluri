import type { Language } from "../i18n";

export type CareerToolKey =
  | "resume"
  | "interview"
  | "english"
  | "aptitude"
  | "reasoning"
  | "computer"
  | "mock"
  | "guidance";

export type CareerEducationLevel = "secondary" | "higherSecondary" | "degree" | "vocational" | "other";
export type CareerGuidanceInterest = "english" | "aptitude" | "computer" | "mock";

interface CareerToolsTranslation {
  eyebrow: string;
  title: string;
  intro: string;
  backToSkills: string;
  backToTools: string;
  openTool: string;
  reviewBanner: string;
  reviewLabel: string;
  practiceLabel: string;
  unofficialLabel: string;
  answerKeyLabel: string;
  privacyNote: string;
  noGuarantee: string;
  interviewTips: string[];
  careerSteps: string[];
  mockPrompts: string[];
  selfReview: string[];
  selfReviewHint: string;
  savedLocally: string;
  guidancePrivacy: string;
  guidanceSelectOption: string;
  guidanceRequired: string;
  guidanceEducationLabel: string;
  guidanceEducationOptions: Record<CareerEducationLevel, string>;
  guidanceInterestLabel: string;
  guidanceInterestOptions: Record<CareerGuidanceInterest, string>;
  guidanceSkillLabel: string;
  guidanceSkillPlaceholder: string;
  guidanceSaveContinue: string;
  guidanceSavedStatus: string;
  guidancePlanTitle: string;
  guidancePracticeNext: string;
  guidanceEditProfile: string;
  guidanceLoadError: string;
  guidanceSaveError: string;
  guidanceClearError: string;
  interviewPrivacy: string;
  interviewRoleLabel: string;
  interviewRolePlaceholder: string;
  interviewIntroLabel: string;
  interviewIntroPlaceholder: string;
  interviewExampleLabel: string;
  interviewExamplePlaceholder: string;
  interviewQuestionLabel: string;
  interviewQuestionPlaceholder: string;
  interviewSaveContinue: string;
  interviewSavedStatus: string;
  interviewPlanTitle: string;
  interviewMockNext: string;
  interviewEdit: string;
  interviewLoadError: string;
  interviewSaveError: string;
  interviewClearError: string;
  interviewRequired: string;
  resumeSaveDraft: string;
  resumeSavedStatus: string;
  resumeLoadError: string;
  resumeSaveError: string;
  resumeClearError: string;
  resumeRequired: string;
  resumeName: string;
  resumeEmail: string;
  resumePhone: string;
  resumeSummary: string;
  resumeEducation: string;
  resumeSkills: string;
  resumeExperience: string;
  optional: string;
  resumeNamePlaceholder: string;
  summaryPlaceholder: string;
  listPlaceholder: string;
  printPdf: string;
  printHelp: string;
  clearDraft: string;
  resumePreview: string;
  resumeContact: string;
  checkAnswer: string;
  selectAnswer: string;
  correct: string;
  incorrect: string;
  correctAnswer: string;
  nextQuestion: string;
  question: string;
  of: string;
  answerFeedback: string;
  answerChoice: string;
  mockAnswerLabel: string;
  selfReviewTitle: string;
  modules: Record<CareerToolKey, { title: string; description: string }>;
}

export const careerToolsCopy: Record<Language, CareerToolsTranslation> = {
  en: {
    eyebrow: "CAREER SUPPORT",
    title: "Career learning and guidance",
    intro: "Build skills and practise at your own pace. These tools do not promise a job, selection or certificate.",
    backToSkills: "Back to Skills & Employment",
    backToTools: "Back to career tools",
    openTool: "Open",
    reviewBanner: "",
    reviewLabel: "",
    practiceLabel: "Original practice",
    unofficialLabel: "Not an official exam paper",
    answerKeyLabel: "Answer key checked",
    privacyNote: "Your resume and contact details are saved in this browser only when you choose Save draft. They are not uploaded or synced. Clear draft removes them. Avoid highly sensitive details.",
    noGuarantee: "Guidance only. No job, admission, selection or certificate is guaranteed.",
    interviewTips: [
      "Read the role or course information from its official source and note what is unclear.",
      "Prepare a short introduction using your real skills and experience.",
      "For an example, explain the situation, what you did and what happened. Do not claim experience you do not have.",
      "Practise speaking clearly and listening to the full question.",
      "Ask about duties, costs or conditions that are not clear before making a decision.",
    ],
    careerSteps: [
      "Notice tasks and subjects you enjoy; you do not need to choose a career today.",
      "List skills you already use and one skill you would like to practise.",
      "Compare course content, eligibility, costs and location using the provider's official source.",
      "Ask a trusted counsellor or training centre to explain anything you are unsure about.",
      "Check job details with the employer or official source. This guidance cannot promise a job or income.",
    ],
    mockPrompts: [
      "Please introduce yourself and describe one skill you are learning.",
      "Tell me about a time you solved a practical problem.",
      "What would you like to learn in your next role or course?",
      "What interests you about this role or course?",
      "What is one strength you can bring to this opportunity?",
      "Tell me about a time you worked with another person.",
      "How do you organise your tasks when you have a deadline?",
      "What do you do when you do not understand an instruction?",
      "Describe a mistake you learned from. What did you change?",
      "How would you respond to feedback about your work?",
      "What is one skill you are currently improving, and how do you practise it?",
      "How would you explain a difficult idea to someone new to it?",
      "Tell me about a time you had to learn something quickly.",
      "What would you do if you were unable to finish a task on time?",
      "How do you make sure you have understood a person's request?",
      "What kind of support or training would help you do this work well?",
      "What questions do you have about the duties, schedule or expectations?",
      "Why should you be considered for this role? Use only examples that are true for you.",
      "How do you stay calm and focused when you feel nervous?",
      "What would you hope to accomplish during your first week?",
    ],
    selfReview: [
      "I answered the question that was asked.",
      "I gave one clear example or explained that I do not have an example yet.",
      "I described my own actions honestly.",
      "I spoke clearly and kept my answer focused.",
      "I identified one thing to practise next time.",
    ],
    selfReviewHint: "Write or say your answer aloud, then review it yourself. This is not recorded, scored or sent anywhere.",
    savedLocally: "Draft is only in this page's memory.",
    guidancePrivacy: "Only your education level, learning interest and skill goal are saved in this browser. They are not sent to an account or server. Do not enter sensitive personal details.",
    guidanceSelectOption: "Choose an option",
    guidanceRequired: "Choose your education and practice interest, then enter one skill you want to build.",
    guidanceEducationLabel: "Your education or training",
    guidanceEducationOptions: {
      secondary: "Secondary school",
      higherSecondary: "Intermediate / higher secondary",
      degree: "Degree or above",
      vocational: "Vocational or certificate training",
      other: "Other / prefer not to say",
    },
    guidanceInterestLabel: "What would you like to practise?",
    guidanceInterestOptions: {
      english: "English and communication",
      aptitude: "Numerical skills",
      computer: "Computer and digital skills",
      mock: "Interview and speaking practice",
    },
    guidanceSkillLabel: "One skill you want to build",
    guidanceSkillPlaceholder: "For example: typing, spoken English, or basic computer use",
    guidanceSaveContinue: "Save profile and continue",
    guidanceSavedStatus: "Your profile is saved on this browser only.",
    guidancePlanTitle: "Your next steps",
    guidancePracticeNext: "Open my practice",
    guidanceEditProfile: "Change answers",
    guidanceLoadError: "The saved profile could not be read. Review the fields and save it again.",
    guidanceSaveError: "The profile could not be saved in this browser. Check browser storage settings and try again.",
    guidanceClearError: "The saved profile could not be removed from this browser.",
    interviewPrivacy: "Your preparation notes are saved only in this browser. They are not sent to an account or server. Avoid passwords, identity numbers and other sensitive details.",
    interviewRoleLabel: "Job or course you are preparing for",
    interviewRolePlaceholder: "For example: entry-level data-entry role",
    interviewIntroLabel: "Your short introduction",
    interviewIntroPlaceholder: "Briefly describe your real skills, learning and experience.",
    interviewExampleLabel: "One real example: situation, what you did, and the result",
    interviewExamplePlaceholder: "Use a real example from work, study or daily life. It is okay to say you are still learning.",
    interviewQuestionLabel: "A question you want to ask the interviewer",
    interviewQuestionPlaceholder: "For example: What would the first week involve?",
    interviewSaveContinue: "Save preparation and continue",
    interviewSavedStatus: "Your interview preparation is saved in this browser only.",
    interviewPlanTitle: "Your interview preparation",
    interviewMockNext: "Continue to mock interview",
    interviewEdit: "Change answers",
    interviewLoadError: "The saved preparation could not be read. Review the fields and save it again.",
    interviewSaveError: "The preparation could not be saved in this browser. Check browser storage settings and try again.",
    interviewClearError: "The saved preparation could not be removed from this browser.",
    interviewRequired: "Enter the role or course, a short introduction, and one real example before continuing.",
    resumeSaveDraft: "Save draft",
    resumeSavedStatus: "Your resume draft is saved in this browser only.",
    resumeLoadError: "The saved resume draft could not be read. Review it and save again.",
    resumeSaveError: "The resume draft could not be saved in this browser. Check browser storage settings and try again.",
    resumeClearError: "The saved resume draft could not be removed from this browser.",
    resumeRequired: "Enter your name before saving the resume draft.",
    resumeName: "Name",
    resumeEmail: "Email",
    resumePhone: "Phone",
    resumeSummary: "Short profile",
    resumeEducation: "Education or training",
    resumeSkills: "Skills",
    resumeExperience: "Experience or activities",
    optional: "Optional",
    resumeNamePlaceholder: "Your name",
    summaryPlaceholder: "A few lines about your interests and strengths",
    listPlaceholder: "Write one item per line",
    printPdf: "Print / Save as PDF",
    printHelp: "Your device's print dialog may offer “Save as PDF”. Nothing is sent to this website.",
    clearDraft: "Clear draft",
    resumePreview: "Resume preview",
    resumeContact: "Contact",
    checkAnswer: "Check answer",
    selectAnswer: "Choose an answer first.",
    correct: "Correct",
    incorrect: "Not quite",
    correctAnswer: "Answer",
    nextQuestion: "Next question",
    question: "Question",
    of: "of",
    answerFeedback: "Answer feedback",
    answerChoice: "Select one answer",
    mockAnswerLabel: "Your practice answer",
    selfReviewTitle: "Self-review checklist",
    modules: {
      resume: { title: "Resume Builder", description: "Draft a resume on this device and print it or save it as a PDF." },
      interview: { title: "Interview Preparation", description: "Prepare honest examples, practise listening and ask clear questions." },
      english: { title: "English Practice", description: "Practise with 60+ original English questions and review checked answers." },
      aptitude: { title: "Aptitude", description: "Work through 70 arithmetic questions with explanations." },
      reasoning: { title: "Reasoning", description: "Try 70 sequence, pattern, direction and logic questions." },
      computer: { title: "Computer Knowledge", description: "Practise 50 computer, internet and account-safety questions." },
      mock: { title: "Mock Interviews", description: "Practise 20 guided interview prompts and review your answers privately." },
      guidance: { title: "Career Guidance", description: "Reflect on interests and compare learning options without promises." },
    },
  },
  te: {
    eyebrow: "కెరీర్ సహాయం",
    title: "కెరీర్ అభ్యాసం మరియు మార్గదర్శకత్వం",
    intro: "మీ వేగంతో నైపుణ్యాలను అభ్యసించండి. ఈ సాధనాలు ఉద్యోగం, ఎంపిక లేదా సర్టిఫికెట్‌ను హామీ ఇవ్వవు.",
    backToSkills: "నైపుణ్యాలు & ఉపాధికి తిరిగి వెళ్లండి",
    backToTools: "కెరీర్ సాధనాలకు తిరిగి వెళ్లండి",
    openTool: "తెరవండి",
    reviewBanner: "తెలుగు అనువాదం మానవ సమీక్ష కోసం వేచి ఉంది. అనువదించిన సూచనలు మరియు అభ్యాస ప్రశ్నలను జాగ్రత్తగా పరిశీలించండి.",
    reviewLabel: "తెలుగు అనువాదానికి మానవ సమీక్ష అవసరం",
    practiceLabel: "మూల అభ్యాస ప్రశ్న",
    unofficialLabel: "అధికారిక పరీక్ష పత్రం కాదు",
    answerKeyLabel: "సమాధాన కీ పరిశీలించబడింది",
    privacyNote: "మీరు Save draft ఎంచుకున్నప్పుడు మాత్రమే రెజ్యూమే, సంప్రదింపు వివరాలు ఈ బ్రౌజర్‌లో సేవ్ అవుతాయి. అవి అప్‌లోడ్ లేదా సమకాలీకరణ కావు. Clear draft వాటిని తొలగిస్తుంది. అత్యంత సున్నితమైన వివరాలు నమోదు చేయవద్దు.",
    noGuarantee: "ఇది మార్గదర్శకత్వం మాత్రమే. ఉద్యోగం, ప్రవేశం, ఎంపిక లేదా సర్టిఫికెట్ హామీ కాదు.",
    interviewTips: [
      "పని లేదా కోర్సు వివరాలను అధికారిక మూలంలో చదివి, అర్థంకాని విషయాలను గుర్తించండి.",
      "మీ నిజమైన నైపుణ్యాలు మరియు అనుభవంతో చిన్న పరిచయాన్ని సిద్ధం చేసుకోండి.",
      "ఉదాహరణ చెప్పేటప్పుడు పరిస్థితి, మీరు చేసిన పని, ఫలితం వివరించండి. లేని అనుభవాన్ని చెప్పవద్దు.",
      "స్పష్టంగా మాట్లాడటం, ప్రశ్నను పూర్తిగా వినడం అభ్యసించండి.",
      "పని బాధ్యతలు, ఖర్చులు లేదా షరతులు స్పష్టంగా లేకపోతే నిర్ణయం తీసుకునే ముందు అడగండి.",
    ],
    careerSteps: [
      "మీకు నచ్చే పనులు లేదా విషయాలను గమనించండి; ఈరోజే కెరీర్ ఎంచుకోవాల్సిన అవసరం లేదు.",
      "మీకు ఇప్పటికే ఉన్న నైపుణ్యాలు, అభ్యసించాలనుకునే ఒక నైపుణ్యాన్ని రాయండి.",
      "శిక్షణ సంస్థ అధికారిక మూలం ద్వారా కోర్సు విషయాలు, అర్హత, ఖర్చు, ప్రదేశాన్ని పోల్చండి.",
      "అర్థంకాని విషయాలను నమ్మకమైన మార్గదర్శి లేదా శిక్షణ కేంద్రాన్ని అడగండి.",
      "ఉద్యోగ వివరాలను యజమాని లేదా అధికారిక మూలంతో నిర్ధారించండి. ఈ మార్గదర్శకత్వం ఉద్యోగం లేదా ఆదాయాన్ని హామీ ఇవ్వదు.",
    ],
    mockPrompts: [
      "మీ గురించి చెప్పండి. మీరు నేర్చుకుంటున్న ఒక నైపుణ్యాన్ని వివరించండి.",
      "మీరు ఒక ఆచరణాత్మక సమస్యను పరిష్కరించిన సందర్భం గురించి చెప్పండి.",
      "మీ తదుపరి పని లేదా కోర్సులో ఏమి నేర్చుకోవాలనుకుంటున్నారు?",
      "ఈ పని లేదా కోర్సు పట్ల మీకు ఆసక్తి ఎందుకు?",
      "ఈ అవకాశానికి మీరు తీసుకురాగల ఒక బలం ఏమిటి?",
      "మరొకరితో కలిసి పనిచేసిన సందర్భం గురించి చెప్పండి.",
      "గడువు ఉన్నప్పుడు పనులను ఎలా క్రమబద్ధీకరిస్తారు?",
      "సూచన అర్థం కాకపోతే మీరు ఏమి చేస్తారు?",
      "మీరు నేర్చుకున్న ఒక తప్పు గురించి, ఆ తర్వాత ఏమి మార్చారో చెప్పండి.",
      "మీ పనిపై వచ్చిన సూచనకు ఎలా స్పందిస్తారు?",
      "ప్రస్తుతం మెరుగుపరుచుకుంటున్న ఒక నైపుణ్యం ఏమిటి? దాన్ని ఎలా అభ్యసిస్తున్నారు?",
      "కష్టమైన విషయాన్ని కొత్తగా నేర్చుకునేవారికి ఎలా వివరిస్తారు?",
      "త్వరగా ఏదైనా నేర్చుకోవాల్సి వచ్చిన సందర్భం గురించి చెప్పండి.",
      "ఒక పనిని సమయానికి పూర్తి చేయలేకపోతే ఏమి చేస్తారు?",
      "ఎదుటివారి అభ్యర్థనను అర్థం చేసుకున్నారని ఎలా నిర్ధారిస్తారు?",
      "ఈ పనిని బాగా చేయడానికి ఎలాంటి సహాయం లేదా శిక్షణ ఉపయోగపడుతుంది?",
      "పని బాధ్యతలు, సమయాలు లేదా అంచనాల గురించి మీకు ఏమైనా ప్రశ్నలున్నాయా?",
      "ఈ పనికి మిమ్మల్ని ఎందుకు పరిగణించాలి? మీ నిజమైన ఉదాహరణలనే చెప్పండి.",
      "ఆందోళనగా ఉన్నప్పుడు ప్రశాంతంగా, ఏకాగ్రతతో ఎలా ఉంటారు?",
      "మొదటి వారంలో మీరు ఏమి సాధించాలని ఆశిస్తారు?",
    ],
    selfReview: [
      "అడిగిన ప్రశ్నకే సమాధానం ఇచ్చాను.",
      "ఒక స్పష్టమైన ఉదాహరణ చెప్పాను లేదా ఇంకా ఉదాహరణ లేదని నిజాయితీగా చెప్పాను.",
      "నేను చేసిన పనిని నిజాయితీగా వివరించాను.",
      "స్పష్టంగా మాట్లాడి, సమాధానాన్ని అంశానికి పరిమితం చేశాను.",
      "తదుపరి సారి అభ్యసించాల్సిన ఒక విషయాన్ని గుర్తించాను.",
    ],
    selfReviewHint: "మీ సమాధానం రాయండి లేదా గట్టిగా చెప్పి, మీరే పరిశీలించుకోండి. ఇది రికార్డు, స్కోరు లేదా ఎక్కడికీ పంపబడదు.",
    savedLocally: "ముసాయిదా ఈ పేజీ మెమరీలో మాత్రమే ఉంది.",
    guidancePrivacy: "మీ విద్యా స్థాయి, అభ్యాస ఆసక్తి, నేర్చుకోవాలనుకునే నైపుణ్యం మాత్రమే ఈ బ్రౌజర్‌లో సేవ్ అవుతాయి. అవి ఖాతాకు లేదా సర్వర్‌కు పంపబడవు. సున్నితమైన వ్యక్తిగత వివరాలు నమోదు చేయవద్దు.",
    guidanceSelectOption: "ఒక ఎంపికను ఎంచుకోండి",
    guidanceRequired: "మీ విద్య, అభ్యాస ఆసక్తిని ఎంచుకుని, అభివృద్ధి చేయాలనుకునే ఒక నైపుణ్యాన్ని నమోదు చేయండి.",
    guidanceEducationLabel: "మీ విద్య లేదా శిక్షణ",
    guidanceEducationOptions: {
      secondary: "పాఠశాల విద్య",
      higherSecondary: "ఇంటర్మీడియట్ / ఉన్నత పాఠశాల",
      degree: "డిగ్రీ లేదా అంతకంటే ఎక్కువ",
      vocational: "వృత్తి లేదా సర్టిఫికెట్ శిక్షణ",
      other: "ఇతర / చెప్పదలచుకోలేదు",
    },
    guidanceInterestLabel: "మీరు దేనిని అభ్యసించాలనుకుంటున్నారు?",
    guidanceInterestOptions: {
      english: "ఆంగ్లం మరియు సంభాషణ",
      aptitude: "సంఖ్యా నైపుణ్యాలు",
      computer: "కంప్యూటర్ మరియు డిజిటల్ నైపుణ్యాలు",
      mock: "ఇంటర్వ్యూ మరియు మాట్లాడే అభ్యాసం",
    },
    guidanceSkillLabel: "మీరు అభివృద్ధి చేయాలనుకునే ఒక నైపుణ్యం",
    guidanceSkillPlaceholder: "ఉదాహరణకు: టైపింగ్, మాట్లాడే ఆంగ్లం లేదా ప్రాథమిక కంప్యూటర్ వినియోగం",
    guidanceSaveContinue: "ప్రొఫైల్‌ను సేవ్ చేసి కొనసాగండి",
    guidanceSavedStatus: "మీ ప్రొఫైల్ ఈ బ్రౌజర్‌లో మాత్రమే సేవ్ అయింది.",
    guidancePlanTitle: "మీ తదుపరి దశలు",
    guidancePracticeNext: "నా అభ్యాసాన్ని తెరవండి",
    guidanceEditProfile: "సమాధానాలను మార్చండి",
    guidanceLoadError: "సేవ్ చేసిన ప్రొఫైల్ చదవలేకపోయాం. వివరాలను పరిశీలించి మళ్లీ సేవ్ చేయండి.",
    guidanceSaveError: "ఈ బ్రౌజర్‌లో ప్రొఫైల్ సేవ్ కాలేదు. బ్రౌజర్ నిల్వ సెట్టింగులను పరిశీలించి మళ్లీ ప్రయత్నించండి.",
    guidanceClearError: "ఈ బ్రౌజర్‌లో సేవ్ చేసిన ప్రొఫైల్‌ను తొలగించలేకపోయాం.",
    interviewPrivacy: "మీ సిద్ధత గమనికలు ఈ బ్రౌజర్‌లో మాత్రమే సేవ్ అవుతాయి. అవి ఖాతాకు లేదా సర్వర్‌కు పంపబడవు. పాస్‌వర్డ్‌లు, గుర్తింపు సంఖ్యలు లేదా ఇతర సున్నితమైన వివరాలు నమోదు చేయవద్దు.",
    interviewRoleLabel: "మీరు సిద్ధమవుతున్న ఉద్యోగం లేదా కోర్సు",
    interviewRolePlaceholder: "ఉదాహరణకు: ప్రారంభ స్థాయి డేటా ఎంట్రీ ఉద్యోగం",
    interviewIntroLabel: "మీ చిన్న పరిచయం",
    interviewIntroPlaceholder: "మీ నిజమైన నైపుణ్యాలు, అభ్యాసం, అనుభవం గురించి సంక్షిప్తంగా రాయండి.",
    interviewExampleLabel: "ఒక నిజమైన ఉదాహరణ: పరిస్థితి, మీరు చేసిన పని, ఫలితం",
    interviewExamplePlaceholder: "పని, చదువు లేదా రోజువారీ జీవితంలోని నిజమైన ఉదాహరణ రాయండి. ఇంకా నేర్చుకుంటున్నానని చెప్పవచ్చు.",
    interviewQuestionLabel: "ఇంటర్వ్యూయర్‌ను అడగాలనుకునే ప్రశ్న",
    interviewQuestionPlaceholder: "ఉదాహరణకు: మొదటి వారంలో ఎలాంటి పనులు ఉంటాయి?",
    interviewSaveContinue: "సిద్ధతను సేవ్ చేసి కొనసాగండి",
    interviewSavedStatus: "మీ ఇంటర్వ్యూ సిద్ధత ఈ బ్రౌజర్‌లో మాత్రమే సేవ్ అయింది.",
    interviewPlanTitle: "మీ ఇంటర్వ్యూ సిద్ధత",
    interviewMockNext: "మాక్ ఇంటర్వ్యూకు కొనసాగండి",
    interviewEdit: "సమాధానాలను మార్చండి",
    interviewLoadError: "సేవ్ చేసిన సిద్ధతను చదవలేకపోయాం. వివరాలను పరిశీలించి మళ్లీ సేవ్ చేయండి.",
    interviewSaveError: "ఈ బ్రౌజర్‌లో సిద్ధత సేవ్ కాలేదు. బ్రౌజర్ నిల్వ సెట్టింగులను పరిశీలించి మళ్లీ ప్రయత్నించండి.",
    interviewClearError: "ఈ బ్రౌజర్‌లో సేవ్ చేసిన సిద్ధతను తొలగించలేకపోయాం.",
    interviewRequired: "కొనసాగడానికి ఉద్యోగం లేదా కోర్సు, చిన్న పరిచయం, ఒక నిజమైన ఉదాహరణ నమోదు చేయండి.",
    resumeSaveDraft: "ముసాయిదా సేవ్ చేయండి",
    resumeSavedStatus: "మీ రెజ్యూమే ముసాయిదా ఈ బ్రౌజర్‌లో మాత్రమే సేవ్ అయింది.",
    resumeLoadError: "సేవ్ చేసిన రెజ్యూమే ముసాయిదాను చదవలేకపోయాం. పరిశీలించి మళ్లీ సేవ్ చేయండి.",
    resumeSaveError: "ఈ బ్రౌజర్‌లో రెజ్యూమే ముసాయిదా సేవ్ కాలేదు. బ్రౌజర్ నిల్వ సెట్టింగులను పరిశీలించి మళ్లీ ప్రయత్నించండి.",
    resumeClearError: "ఈ బ్రౌజర్‌లో సేవ్ చేసిన రెజ్యూమే ముసాయిదాను తొలగించలేకపోయాం.",
    resumeRequired: "రెజ్యూమే ముసాయిదాను సేవ్ చేయడానికి మీ పేరు నమోదు చేయండి.",
    resumeName: "పేరు",
    resumeEmail: "ఇమెయిల్",
    resumePhone: "ఫోన్",
    resumeSummary: "చిన్న పరిచయం",
    resumeEducation: "విద్య లేదా శిక్షణ",
    resumeSkills: "నైపుణ్యాలు",
    resumeExperience: "అనుభవం లేదా కార్యకలాపాలు",
    optional: "ఐచ్ఛికం",
    resumeNamePlaceholder: "మీ పేరు",
    summaryPlaceholder: "మీ ఆసక్తులు, బలాల గురించి కొన్ని వాక్యాలు",
    listPlaceholder: "ప్రతి అంశాన్ని కొత్త వరుసలో రాయండి",
    printPdf: "ముద్రించండి / PDFగా సేవ్ చేయండి",
    printHelp: "మీ పరికరంలోని ముద్రణ విండోలో “PDFగా సేవ్” ఎంపిక ఉండవచ్చు. సమాచారం ఈ వెబ్‌సైట్‌కు పంపబడదు.",
    clearDraft: "ముసాయిదా తొలగించండి",
    resumePreview: "రెజ్యూమే నమూనా",
    resumeContact: "సంప్రదింపు",
    checkAnswer: "సమాధానాన్ని పరిశీలించండి",
    selectAnswer: "ముందుగా ఒక సమాధానం ఎంచుకోండి.",
    correct: "సరైన సమాధానం",
    incorrect: "మళ్లీ ప్రయత్నించండి",
    correctAnswer: "సమాధానం",
    nextQuestion: "తదుపరి ప్రశ్న",
    question: "ప్రశ్న",
    of: "లో",
    answerFeedback: "సమాధాన సమాచారం",
    answerChoice: "ఒక సమాధానాన్ని ఎంచుకోండి",
    mockAnswerLabel: "మీ అభ్యాస సమాధానం",
    selfReviewTitle: "స్వీయ సమీక్ష జాబితా",
    modules: {
      resume: { title: "రెజ్యూమే తయారీ", description: "ఈ పరికరంలో రెజ్యూమే రాసి ముద్రించండి లేదా PDFగా సేవ్ చేయండి." },
      interview: { title: "ఇంటర్వ్యూ సిద్ధత", description: "నిజమైన ఉదాహరణలు సిద్ధం చేసుకోండి, వినడం అభ్యసించండి, స్పష్టమైన ప్రశ్నలు అడగండి." },
      english: { title: "ఆంగ్ల అభ్యాసం", description: "60కి పైగా మూల ఆంగ్ల ప్రశ్నలను అభ్యసించి, సమాధానాలను పరిశీలించండి." },
      aptitude: { title: "సామర్థ్య గణితం", description: "వివరణలతో 70 గణిత ప్రశ్నలను అభ్యసించండి." },
      reasoning: { title: "తార్కిక ఆలోచన", description: "క్రమం, నమూనా, దిశ, తర్కంపై 70 ప్రశ్నలను ప్రయత్నించండి." },
      computer: { title: "కంప్యూటర్ పరిజ్ఞానం", description: "కంప్యూటర్, ఇంటర్నెట్, ఖాతా భద్రతపై 50 ప్రశ్నలను అభ్యసించండి." },
      mock: { title: "మాక్ ఇంటర్వ్యూ", description: "20 ఇంటర్వ్యూ ప్రశ్నలను అభ్యసించి, మీ సమాధానాలను మీరే సమీక్షించుకోండి." },
      guidance: { title: "కెరీర్ మార్గదర్శకత్వం", description: "హామీలు లేకుండా మీ ఆసక్తులను ఆలోచించి, అభ్యాస ఎంపికలను పోల్చండి." },
    },
  },
  hi: {
    eyebrow: "कैरियर सहायता",
    title: "कैरियर अभ्यास और मार्गदर्शन",
    intro: "अपनी गति से कौशल का अभ्यास करें। ये साधन नौकरी, चयन या प्रमाणपत्र का वादा नहीं करते।",
    backToSkills: "कौशल और रोज़गार पर वापस जाएँ",
    backToTools: "कैरियर साधनों पर वापस जाएँ",
    openTool: "खोलें",
    reviewBanner: "हिन्दी अनुवाद मानवीय समीक्षा की प्रतीक्षा में है। अनुवादित निर्देशों और अभ्यास प्रश्नों को सावधानी से देखें।",
    reviewLabel: "हिन्दी अनुवाद की मानवीय समीक्षा आवश्यक",
    practiceLabel: "मौलिक अभ्यास प्रश्न",
    unofficialLabel: "आधिकारिक परीक्षा-पत्र नहीं",
    answerKeyLabel: "उत्तर-जाँच की गई",
    privacyNote: "Save draft चुनने पर आपका बायोडाटा और संपर्क विवरण केवल इसी ब्राउज़र में सहेजे जाते हैं। वे अपलोड या सिंक नहीं होते। Clear draft उन्हें हटाता है। अत्यधिक संवेदनशील जानकारी न दें।",
    noGuarantee: "यह केवल मार्गदर्शन है। नौकरी, प्रवेश, चयन या प्रमाणपत्र की गारंटी नहीं है।",
    interviewTips: [
      "काम या पाठ्यक्रम की जानकारी उसके आधिकारिक स्रोत से पढ़ें और अस्पष्ट बातों को लिखें।",
      "अपने वास्तविक कौशल और अनुभव से छोटा परिचय तैयार करें।",
      "उदाहरण देते समय स्थिति, अपना काम और परिणाम बताएँ। ऐसा अनुभव न बताएँ जो आपके पास नहीं है।",
      "स्पष्ट बोलने और पूरा प्रश्न सुनने का अभ्यास करें।",
      "काम, खर्च या शर्तें स्पष्ट न हों तो निर्णय से पहले पूछें।",
    ],
    careerSteps: [
      "उन कामों और विषयों पर ध्यान दें जो आपको पसंद हैं; आज ही कैरियर चुनना आवश्यक नहीं है।",
      "अपने मौजूदा कौशल और अभ्यास करने योग्य एक नए कौशल की सूची बनाएँ।",
      "प्रशिक्षण प्रदाता के आधिकारिक स्रोत से पाठ्यक्रम, पात्रता, खर्च और स्थान की तुलना करें।",
      "अस्पष्ट बातों के लिए भरोसेमंद परामर्शदाता या प्रशिक्षण केंद्र से पूछें।",
      "नौकरी की जानकारी नियोक्ता या आधिकारिक स्रोत से जाँचें। यह मार्गदर्शन नौकरी या आय का वादा नहीं करता।",
    ],
    mockPrompts: [
      "अपना परिचय दें और उस कौशल के बारे में बताएँ जिसे आप सीख रहे हैं।",
      "किसी व्यावहारिक समस्या को हल करने के अपने अनुभव के बारे में बताएँ।",
      "आप अपने अगले काम या पाठ्यक्रम में क्या सीखना चाहेंगे?",
      "इस काम या पाठ्यक्रम में आपकी रुचि क्यों है?",
      "आप इस अवसर के लिए कौन-सी एक अच्छी क्षमता ला सकते हैं?",
      "किसी दूसरे व्यक्ति के साथ काम करने का एक अनुभव बताएँ।",
      "समय-सीमा होने पर आप अपने काम कैसे व्यवस्थित करते हैं?",
      "निर्देश समझ में न आए तो आप क्या करते हैं?",
      "ऐसी गलती बताएँ जिससे आपने कुछ सीखा। आपने क्या बदला?",
      "अपने काम पर मिली प्रतिक्रिया पर आप कैसे प्रतिक्रिया देंगे?",
      "आप अभी कौन-सा कौशल सुधार रहे हैं और उसका अभ्यास कैसे करते हैं?",
      "किसी कठिन बात को नए सीखने वाले को कैसे समझाएँगे?",
      "ऐसे समय के बारे में बताएँ जब आपको कुछ जल्दी सीखना पड़ा।",
      "यदि आप कोई काम समय पर पूरा न कर पाएँ तो क्या करेंगे?",
      "आप कैसे सुनिश्चित करते हैं कि आपने किसी का अनुरोध समझ लिया है?",
      "यह काम अच्छी तरह करने के लिए कौन-सी सहायता या प्रशिक्षण उपयोगी होगा?",
      "काम की जिम्मेदारियों, समय-सारणी या अपेक्षाओं के बारे में आपके क्या प्रश्न हैं?",
      "इस काम के लिए आपको क्यों चुना जाना चाहिए? केवल सच्चे उदाहरण दें।",
      "घबराहट होने पर आप शांत और केंद्रित कैसे रहते हैं?",
      "पहले सप्ताह में आप क्या हासिल करने की आशा करेंगे?",
    ],
    selfReview: [
      "मैंने पूछे गए प्रश्न का ही उत्तर दिया।",
      "मैंने एक स्पष्ट उदाहरण दिया या ईमानदारी से कहा कि अभी उदाहरण नहीं है।",
      "मैंने अपने काम के बारे में ईमानदारी से बताया।",
      "मैंने स्पष्ट और विषय पर रहकर उत्तर दिया।",
      "मैंने अगली बार अभ्यास करने के लिए एक बात चुनी।",
    ],
    selfReviewHint: "अपना उत्तर लिखें या बोलकर अभ्यास करें, फिर स्वयं समीक्षा करें। इसे रिकॉर्ड, स्कोर या कहीं भेजा नहीं जाता।",
    savedLocally: "मसौदा केवल इस पृष्ठ की मेमोरी में है।",
    guidancePrivacy: "केवल आपकी शिक्षा का स्तर, सीखने की रुचि और कौशल लक्ष्य इसी ब्राउज़र में सहेजे जाते हैं। वे किसी खाते या सर्वर पर नहीं भेजे जाते। संवेदनशील निजी जानकारी न दें।",
    guidanceSelectOption: "एक विकल्प चुनें",
    guidanceRequired: "अपनी शिक्षा और अभ्यास की रुचि चुनें, फिर विकसित करने योग्य एक कौशल लिखें।",
    guidanceEducationLabel: "आपकी शिक्षा या प्रशिक्षण",
    guidanceEducationOptions: {
      secondary: "माध्यमिक विद्यालय",
      higherSecondary: "इंटरमीडिएट / उच्च माध्यमिक",
      degree: "डिग्री या उससे ऊपर",
      vocational: "व्यावसायिक या प्रमाणपत्र प्रशिक्षण",
      other: "अन्य / बताना नहीं चाहते",
    },
    guidanceInterestLabel: "आप किसका अभ्यास करना चाहेंगे?",
    guidanceInterestOptions: {
      english: "अंग्रेज़ी और संवाद",
      aptitude: "संख्यात्मक कौशल",
      computer: "कंप्यूटर और डिजिटल कौशल",
      mock: "साक्षात्कार और बोलने का अभ्यास",
    },
    guidanceSkillLabel: "एक कौशल जिसे आप विकसित करना चाहते हैं",
    guidanceSkillPlaceholder: "उदाहरण: टाइपिंग, बोलचाल की अंग्रेज़ी या बुनियादी कंप्यूटर उपयोग",
    guidanceSaveContinue: "प्रोफ़ाइल सहेजें और आगे बढ़ें",
    guidanceSavedStatus: "आपकी प्रोफ़ाइल केवल इसी ब्राउज़र में सहेजी गई है।",
    guidancePlanTitle: "आपके अगले कदम",
    guidancePracticeNext: "मेरा अभ्यास खोलें",
    guidanceEditProfile: "उत्तर बदलें",
    guidanceLoadError: "सहेजी गई प्रोफ़ाइल पढ़ी नहीं जा सकी। जानकारी जाँचकर फिर से सहेजें।",
    guidanceSaveError: "प्रोफ़ाइल इस ब्राउज़र में सहेजी नहीं जा सकी। ब्राउज़र स्टोरेज सेटिंग जाँचकर फिर प्रयास करें।",
    guidanceClearError: "इस ब्राउज़र से सहेजी गई प्रोफ़ाइल हटाई नहीं जा सकी।",
    interviewPrivacy: "आपकी तैयारी के नोट केवल इसी ब्राउज़र में सहेजे जाते हैं। वे किसी खाते या सर्वर पर नहीं भेजे जाते। पासवर्ड, पहचान संख्या या अन्य संवेदनशील जानकारी न लिखें।",
    interviewRoleLabel: "जिस नौकरी या पाठ्यक्रम के लिए तैयारी कर रहे हैं",
    interviewRolePlaceholder: "उदाहरण: शुरुआती स्तर की डेटा-एंट्री नौकरी",
    interviewIntroLabel: "आपका संक्षिप्त परिचय",
    interviewIntroPlaceholder: "अपने वास्तविक कौशल, सीखने और अनुभव का संक्षिप्त परिचय दें।",
    interviewExampleLabel: "एक वास्तविक उदाहरण: स्थिति, आपने क्या किया और परिणाम",
    interviewExamplePlaceholder: "काम, पढ़ाई या रोज़मर्रा के जीवन का वास्तविक उदाहरण दें। आप कह सकते हैं कि आप अभी सीख रहे हैं।",
    interviewQuestionLabel: "साक्षात्कारकर्ता से पूछने के लिए एक सवाल",
    interviewQuestionPlaceholder: "उदाहरण: पहले सप्ताह में कौन-से काम होंगे?",
    interviewSaveContinue: "तैयारी सहेजें और आगे बढ़ें",
    interviewSavedStatus: "आपकी साक्षात्कार तैयारी केवल इसी ब्राउज़र में सहेजी गई है।",
    interviewPlanTitle: "आपकी साक्षात्कार तैयारी",
    interviewMockNext: "मॉक साक्षात्कार पर जाएँ",
    interviewEdit: "उत्तर बदलें",
    interviewLoadError: "सहेजी गई तैयारी पढ़ी नहीं जा सकी। जानकारी जाँचकर फिर से सहेजें।",
    interviewSaveError: "तैयारी इस ब्राउज़र में सहेजी नहीं जा सकी। ब्राउज़र स्टोरेज सेटिंग जाँचकर फिर प्रयास करें।",
    interviewClearError: "इस ब्राउज़र से सहेजी गई तैयारी हटाई नहीं जा सकी।",
    interviewRequired: "आगे बढ़ने से पहले नौकरी या पाठ्यक्रम, संक्षिप्त परिचय और एक वास्तविक उदाहरण लिखें।",
    resumeSaveDraft: "मसौदा सहेजें",
    resumeSavedStatus: "आपका बायोडाटा मसौदा केवल इसी ब्राउज़र में सहेजा गया है।",
    resumeLoadError: "सहेजा गया बायोडाटा मसौदा पढ़ा नहीं जा सका। जाँचकर फिर से सहेजें।",
    resumeSaveError: "बायोडाटा मसौदा इस ब्राउज़र में सहेजा नहीं जा सका। ब्राउज़र स्टोरेज सेटिंग जाँचकर फिर प्रयास करें।",
    resumeClearError: "इस ब्राउज़र से सहेजा गया बायोडाटा मसौदा हटाया नहीं जा सका।",
    resumeRequired: "बायोडाटा मसौदा सहेजने से पहले अपना नाम लिखें।",
    resumeName: "नाम",
    resumeEmail: "ईमेल",
    resumePhone: "फ़ोन",
    resumeSummary: "संक्षिप्त परिचय",
    resumeEducation: "शिक्षा या प्रशिक्षण",
    resumeSkills: "कौशल",
    resumeExperience: "अनुभव या गतिविधियाँ",
    optional: "वैकल्पिक",
    resumeNamePlaceholder: "आपका नाम",
    summaryPlaceholder: "अपनी रुचियों और खूबियों के बारे में कुछ पंक्तियाँ",
    listPlaceholder: "हर बात अलग पंक्ति में लिखें",
    printPdf: "प्रिंट करें / PDF के रूप में सेव करें",
    printHelp: "आपके उपकरण के प्रिंट संवाद में “Save as PDF” विकल्प हो सकता है। जानकारी इस वेबसाइट पर नहीं भेजी जाती।",
    clearDraft: "मसौदा मिटाएँ",
    resumePreview: "बायोडाटा पूर्वावलोकन",
    resumeContact: "संपर्क",
    checkAnswer: "उत्तर जाँचें",
    selectAnswer: "पहले एक उत्तर चुनें।",
    correct: "सही",
    incorrect: "यह सही नहीं है",
    correctAnswer: "उत्तर",
    nextQuestion: "अगला प्रश्न",
    question: "प्रश्न",
    of: "में से",
    answerFeedback: "उत्तर की जानकारी",
    answerChoice: "एक उत्तर चुनें",
    mockAnswerLabel: "आपका अभ्यास उत्तर",
    selfReviewTitle: "स्वयं समीक्षा सूची",
    modules: {
      resume: { title: "बायोडाटा निर्माता", description: "इस उपकरण पर बायोडाटा लिखें, फिर प्रिंट करें या PDF के रूप में सेव करें।" },
      interview: { title: "इंटरव्यू की तैयारी", description: "ईमानदार उदाहरण तैयार करें, ध्यान से सुनने और स्पष्ट प्रश्न पूछने का अभ्यास करें।" },
      english: { title: "अंग्रेज़ी अभ्यास", description: "60 से अधिक मौलिक अंग्रेज़ी प्रश्नों का अभ्यास करें और उत्तर जाँचें।" },
      aptitude: { title: "गणित अभ्यास", description: "हल की व्याख्या के साथ 70 गणित प्रश्न करें।" },
      reasoning: { title: "तर्क अभ्यास", description: "क्रम, पैटर्न, दिशा और तर्क के 70 प्रश्न हल करें।" },
      computer: { title: "कंप्यूटर ज्ञान", description: "कंप्यूटर, इंटरनेट और खाता-सुरक्षा के 50 प्रश्न करें।" },
      mock: { title: "मॉक इंटरव्यू", description: "20 निर्देशित साक्षात्कार प्रश्नों का अभ्यास करें और अपने उत्तर स्वयं देखें।" },
      guidance: { title: "कैरियर मार्गदर्शन", description: "बिना किसी वादे के अपनी रुचियों पर विचार करें और सीखने के विकल्पों की तुलना करें।" },
    },
  },
};
