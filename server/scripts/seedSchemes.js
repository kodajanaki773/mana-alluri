import mongoose from "mongoose";
import { getConfig } from "../config.js";
import { Scheme } from "../models/index.js";

const verifiedAt = new Date("2026-12-13T00:00:00.000Z");
const schemes = [
  {
    slug: "pm-kisan-samman-nidhi",
    name: "PM Kisan Samman Nidhi",
    department: "Department of Agriculture and Farmers Welfare, Ministry of Agriculture and Farmers Welfare",
    category: "Agriculture",
    description: "A Central Sector scheme providing income support to eligible landholding farmer families through direct benefit transfers.",
    eligibility: ["Eligible landholding farmer families, subject to land-record verification and scheme exclusion rules."],
    benefits: ["Financial assistance of ₹6,000 per year, paid in three equal instalments to eligible beneficiaries."],
    documents: ["Aadhaar details", "Landholding records", "Bank account details linked for direct benefit transfer"],
    applicationProcess: ["Apply through the PM-KISAN portal or an authorised Common Service Centre.", "Complete e-KYC and check beneficiary status on the official portal."],
    officialLink: "https://pmkisan.gov.in/",
  },
  {
    slug: "ayushman-bharat-pm-jay",
    name: "Ayushman Bharat PM-JAY",
    department: "National Health Authority, Ministry of Health and Family Welfare",
    category: "Health",
    description: "A publicly funded health assurance scheme that provides eligible families access to cashless secondary and tertiary hospital care at empanelled hospitals.",
    eligibility: ["Eligibility is based on the beneficiary databases and rules adopted by the state or union territory; check the official beneficiary portal."],
    benefits: ["Health cover of up to ₹5 lakh per eligible family per year for covered hospitalisation, subject to current scheme rules and package limits."],
    documents: ["Identity document such as Aadhaar", "Ration card or other family/beneficiary record requested by the state or hospital"],
    applicationProcess: ["Check eligibility on the official PM-JAY beneficiary portal or at an authorised help desk.", "If eligible, complete identity verification and obtain or use the Ayushman card at an empanelled hospital."],
    officialLink: "https://nha.gov.in/PM-JAY",
  },
  {
    slug: "pm-awas-yojana",
    name: "Pradhan Mantri Awas Yojana",
    department: "Ministry of Housing and Urban Affairs / Ministry of Rural Development",
    category: "Housing",
    description: "Government housing programmes supporting eligible households to obtain or improve safe, permanent housing through urban and rural programme components.",
    eligibility: ["Eligibility, income limits, household ownership conditions and application windows differ between PMAY-Urban and PMAY-Gramin and their current phases.", "Applicants should confirm the applicable component and local selection rules with the official portal or local authority."],
    benefits: ["Housing assistance or other support varies by programme component, location and approved beneficiary status."],
    documents: ["Identity and residence proof", "Income and household details", "Land or housing documents where required by the programme component"],
    applicationProcess: ["Use the official PMAY-Urban or PMAY-Gramin portal, as applicable, or contact the local urban body/Gram Panchayat.", "Complete the current application and verification steps for the selected component."],
    officialLink: "https://pmay-urban.gov.in/",
  },
  {
    slug: "sukanya-samriddhi-yojana",
    name: "Sukanya Samriddhi Yojana",
    department: "Department of Economic Affairs, Ministry of Finance",
    category: "Women and Child",
    description: "A small-savings account scheme intended to support the future education and financial needs of a girl child.",
    eligibility: ["A parent or legal guardian may open one account for a girl child before she attains 10 years of age.", "Account-opening and deposit limits are governed by the current scheme rules."],
    benefits: ["Interest is credited at the rate notified by the Government from time to time.", "Permitted withdrawals may be made for higher education; maturity and tax treatment follow the scheme rules."],
    documents: ["Girl child's birth certificate", "Depositor's identity and address proof", "Account-opening form and initial deposit"],
    applicationProcess: ["Apply at an authorised post office or bank.", "Submit the account-opening form and required documents, then make deposits according to the current rules."],
    officialLink: "https://www.nsiindia.gov.in/InternalPage.aspx?Id_Pk=89",
  },
  {
    slug: "beti-bachao-beti-padhao",
    name: "Beti Bachao Beti Padhao",
    department: "Ministry of Women and Child Development",
    category: "Women and Child",
    description: "A national programme promoting the value, protection and education of the girl child through coordinated public awareness and local action.",
    eligibility: ["The programme is implemented through public institutions and community activities; it is not an individual cash-transfer scheme."],
    benefits: ["Supports awareness, education and protection initiatives for girls; it does not provide a direct cash benefit to individual applicants."],
    documents: ["No individual-beneficiary application documents are prescribed for a direct cash benefit.", "Documents for local programme participation depend on the implementing authority."],
    applicationProcess: ["There is no direct application for individual cash assistance.", "Contact the District Programme Officer or Women and Child Development department for local activities and support."],
    officialLink: "https://www.myscheme.gov.in/schemes/bbbp",
  },
  {
    slug: "pm-jan-dhan-yojana",
    name: "PM Jan Dhan Yojana",
    department: "Department of Financial Services, Ministry of Finance",
    category: "Financial Inclusion",
    description: "A financial-inclusion programme enabling unbanked people to access basic banking, remittance, credit, insurance and pension services.",
    eligibility: ["People without an existing bank account can approach a participating bank or Bank Mitra; account-opening rules are set by the bank and applicable KYC requirements."],
    benefits: ["Basic savings bank account with no minimum-balance requirement.", "RuPay debit card and access to eligible overdraft and linked benefit programmes, subject to applicable conditions."],
    documents: ["Aadhaar or another accepted identity document", "Address proof or a permitted small-account declaration, as accepted by the bank"],
    applicationProcess: ["Visit a participating bank branch or Bank Mitra outlet.", "Complete the account-opening and KYC process; ask the bank about RuPay card and overdraft eligibility."],
    officialLink: "https://pmjdy.gov.in/scheme",
  },
  {
    slug: "pm-mudra-yojana",
    name: "PM Mudra Yojana",
    department: "Department of Financial Services, Ministry of Finance",
    category: "Entrepreneurship",
    description: "A credit programme supporting eligible micro enterprises through loans from participating banks and other lending institutions.",
    eligibility: ["Non-corporate, non-farm micro enterprises engaged in income-generating activities may apply, subject to the lender's credit and scheme rules."],
    benefits: ["Business credit is provided as a loan, not a grant; loan amount, terms and repayment are determined under current scheme rules and by the lending institution."],
    documents: ["Identity and address proof", "Business and activity details", "Financial or project documents requested by the lender"],
    applicationProcess: ["Approach a participating bank, small finance bank, NBFC or other authorised lender.", "Submit the lender's application and documents; the lender assesses and decides the loan."],
    officialLink: "https://www.mudra.org.in/",
  },
  {
    slug: "pradhan-mantri-ujjwala-yojana",
    name: "Pradhan Mantri Ujjwala Yojana",
    department: "Ministry of Petroleum and Natural Gas",
    category: "Women and Child",
    description: "A programme providing eligible adult women from poor households access to an LPG connection under the current PMUY conditions.",
    eligibility: ["The applicant must be an adult woman from an eligible poor household.", "The household must not already have an LPG connection from an Oil Marketing Company; current PMUY criteria apply."],
    benefits: ["Eligible beneficiaries receive an LPG connection under scheme rules; refill and stove support depends on the current programme provisions."],
    documents: ["KYC application", "Applicant's Aadhaar", "Ration card or state family-composition document", "Bank account details", "Prescribed deprivation declaration"],
    applicationProcess: ["Apply to an LPG distributor or use the official PMUY online application route.", "Submit KYC and supporting household documents and complete distributor verification."],
    officialLink: "https://pmuy.gov.in/ujjwala2.html",
  },
  {
    slug: "atal-pension-yojana",
    name: "Atal Pension Yojana",
    department: "Pension Fund Regulatory and Development Authority",
    category: "Pension",
    description: "A voluntary pension scheme for eligible subscribers, with a guaranteed minimum monthly pension option beginning at age 60 under scheme conditions.",
    eligibility: ["Indian citizens aged 18 to 40 may enrol, subject to current rules.", "A savings bank or post office savings account and recurring contributions are required."],
    benefits: ["The subscriber selects a pension amount from the scheme's available options; the pension begins at age 60 if contributions and scheme conditions are met."],
    documents: ["Savings bank or post office account", "Aadhaar and mobile details for KYC and account servicing"],
    applicationProcess: ["Enrol through a participating bank or post office using the APY registration process.", "Select the pension option and authorise scheduled contributions from the linked account."],
    officialLink: "https://www.pfrda.org.in/",
  },
  {
    slug: "national-scholarship-portal",
    name: "National Scholarship Portal",
    department: "Ministry of Electronics and Information Technology",
    category: "Education",
    description: "A Government of India portal through which students can discover and apply for participating central, state and other scholarship schemes.",
    eligibility: ["Eligibility, academic requirements, income limits and eligible courses vary by scholarship; check the selected scheme's current guidelines."],
    benefits: ["Scholarship award amounts and payment conditions are specific to each listed scheme and are not uniform across the portal."],
    documents: ["One-Time Registration and identity details as required by the portal", "Income, category, academic, bank and institute documents as required by the selected scholarship"],
    applicationProcess: ["Register or sign in on the National Scholarship Portal.", "Choose an open scholarship, complete the application and submit it for institute and authority verification."],
    officialLink: "https://scholarships.gov.in/",
  },
  {
    slug: "mgnrega",
    name: "Mahatma Gandhi National Rural Employment Guarantee Act (MGNREGA)",
    department: "Department of Rural Development, Ministry of Rural Development",
    category: "Rural Development",
    description: "A rural wage-employment programme providing a legal guarantee of unskilled manual work to eligible rural households under current law and state implementation rules.",
    eligibility: ["Adult members of a rural household willing to do unskilled manual work may request work through their Gram Panchayat."],
    benefits: ["Eligible households may receive up to 100 days of wage employment in a financial year, subject to the Act, work demand and applicable rules."],
    documents: ["Household and identity details", "Residence information", "Photographs and other details required for Job Card registration"],
    applicationProcess: ["Apply for a Job Card at the Gram Panchayat.", "Registered adult members may submit a dated demand for work to the Gram Panchayat or authorised programme officer."],
    officialLink: "https://nrega.dord.gov.in/",
  },
  {
    slug: "e-shram",
    name: "e-Shram Yojana",
    department: "Ministry of Labour and Employment",
    category: "Social Security",
    description: "A national registration platform creating a database of eligible unorganised workers to support access to social-security schemes and services.",
    eligibility: ["Unorganised workers meeting current e-Shram registration conditions may register; exclusions and age rules are specified on the official portal."],
    benefits: ["Registration provides an e-Shram Universal Account Number and supports access to linked schemes; registration alone does not guarantee a cash benefit."],
    documents: ["Aadhaar number", "Mobile number linked to Aadhaar or access to assisted registration", "Bank account details"],
    applicationProcess: ["Register on the official e-Shram portal or obtain assisted registration at an authorised Common Service Centre.", "Check and update profile details on the official portal."],
    officialLink: "https://eshram.gov.in/",
  },
  {
    slug: "ap-post-matric-scholarship-st",
    name: "Post-Matric Scholarship for Scheduled Tribe Students (Andhra Pradesh)",
    department: "Ministry of Tribal Affairs and Government of Andhra Pradesh",
    category: "Tribal Welfare",
    scope: "Andhra Pradesh",
    description: "A centrally sponsored scholarship implemented by States, including Andhra Pradesh, for eligible Scheduled Tribe students pursuing recognised post-matric courses.",
    eligibility: ["The Ministry of Tribal Affairs lists recognised post-matric study and a parental income limit of ₹2.5 lakh per year; confirm current state rules and application-year guidelines before applying."],
    benefits: ["The scheme covers compulsory fees subject to the State limit and a course-dependent maintenance allowance; confirm the current amount and conditions in the official guidelines."],
    documents: ["The official application portal identifies the documents required for the selected course and application year; check it before applying."],
    applicationProcess: ["Apply through the Andhra Pradesh Jnanabhumi portal or the application route specified in the current State notification.", "Complete institution and State verification and track the application through the official portal."],
    officialLink: "https://jnanabhumi.ap.gov.in/",
  },
  {
    slug: "indira-gandhi-national-old-age-pension-scheme",
    name: "Indira Gandhi National Old Age Pension Scheme (IGNOAPS)",
    department: "Department of Rural Development, Ministry of Rural Development",
    category: "Pension",
    description: "A National Social Assistance Programme component providing social assistance to eligible older people through State and Union Territory implementation.",
    eligibility: ["Age, household and other eligibility conditions are set by the current NSAP and State rules; confirm the applicable Andhra Pradesh criteria with the official portal or local authority."],
    benefits: ["Pension assistance is subject to current Central and Andhra Pradesh rules; the payable amount and eligibility must be confirmed with the official source."],
    documents: ["Identity and age proof and household details as requested by the current State application process."],
    applicationProcess: ["Check current eligibility and application instructions with the Andhra Pradesh social security pension portal or local Gram/Ward Secretariat.", "Submit the requested documents and check the application status through the official channel."],
    officialLink: "https://sspensions.ap.gov.in/",
  },
  {
    slug: "indira-gandhi-national-disability-pension-scheme",
    name: "Indira Gandhi National Disability Pension Scheme (IGNDPS)",
    department: "Department of Rural Development, Ministry of Rural Development",
    category: "Pension",
    description: "A National Social Assistance Programme component for eligible persons with disabilities, implemented with State-specific application and verification rules.",
    eligibility: ["Disability, household and other eligibility conditions are defined by current NSAP and Andhra Pradesh rules; confirm the applicable criteria with the official portal or local authority."],
    benefits: ["Pension assistance is subject to current Central and Andhra Pradesh rules; the payable amount and eligibility must be confirmed with the official source."],
    documents: ["Identity, disability and household documents as requested by the current State application process."],
    applicationProcess: ["Check current eligibility and application instructions with the Andhra Pradesh social security pension portal or local Gram/Ward Secretariat.", "Submit the requested documents and check the application status through the official channel."],
    officialLink: "https://sspensions.ap.gov.in/",
  },
];

const classifications = {
  "pm-kisan-samman-nidhi": {
    category: "Agriculture",
    beneficiaries: ["Farmers"],
    keywords: ["farmer", "income support", "landholding", "PM Kisan"],
    sourceName: "PM-KISAN, Department of Agriculture and Farmers Welfare",
  },
  "ayushman-bharat-pm-jay": {
    category: "Healthcare",
    beneficiaries: ["General Public", "Senior Citizens", "Disabled Persons"],
    keywords: ["health", "hospital", "health assurance", "PM-JAY"],
    sourceName: "National Health Authority",
  },
  "pm-awas-yojana": {
    category: "Housing",
    beneficiaries: ["General Public", "Tribal Communities"],
    keywords: ["housing", "house", "urban", "rural", "PMAY"],
    sourceName: "Ministry of Housing and Urban Affairs",
  },
  "sukanya-samriddhi-yojana": {
    category: "Women Welfare",
    beneficiaries: ["Women"],
    keywords: ["girl child", "savings", "women", "education"],
    sourceName: "National Savings Institute, Ministry of Finance",
  },
  "beti-bachao-beti-padhao": {
    category: "Women Welfare",
    beneficiaries: ["Women", "General Public"],
    keywords: ["girl child", "education", "awareness", "women"],
    sourceName: "Ministry of Women and Child Development",
  },
  "pm-jan-dhan-yojana": {
    category: "Financial Inclusion",
    beneficiaries: ["General Public"],
    keywords: ["bank account", "financial inclusion", "banking", "DBT"],
    sourceName: "Department of Financial Services, Ministry of Finance",
  },
  "pm-mudra-yojana": {
    category: "Employment and Skill Development",
    beneficiaries: ["General Public", "Women"],
    keywords: ["micro enterprise", "business loan", "self employment", "MUDRA"],
    sourceName: "Department of Financial Services, Ministry of Finance",
  },
  "pradhan-mantri-ujjwala-yojana": {
    category: "Women Welfare",
    beneficiaries: ["Women"],
    keywords: ["LPG", "cooking gas", "household", "PMUY"],
    sourceName: "Ministry of Petroleum and Natural Gas",
  },
  "atal-pension-yojana": {
    category: "Pension",
    beneficiaries: ["General Public"],
    keywords: ["pension", "retirement", "savings", "APY"],
    sourceName: "Pension Fund Regulatory and Development Authority",
  },
  "national-scholarship-portal": {
    category: "Education",
    beneficiaries: ["Students", "Tribal Communities"],
    keywords: ["scholarship", "student", "education", "NSP"],
    sourceName: "National Scholarship Portal, Government of India",
  },
  mgnrega: {
    category: "Employment and Skill Development",
    beneficiaries: ["General Public", "Farmers"],
    keywords: ["rural employment", "wage work", "job card", "MGNREGA"],
    sourceName: "Ministry of Rural Development",
  },
  "e-shram": {
    category: "Employment and Skill Development",
    beneficiaries: ["General Public", "Women", "Tribal Communities"],
    keywords: ["unorganised workers", "worker registration", "social security", "e-Shram"],
    sourceName: "Ministry of Labour and Employment",
  },
  "ap-post-matric-scholarship-st": {
    category: "Tribal Welfare",
    beneficiaries: ["Students", "Tribal Communities"],
    keywords: ["tribal scholarship", "ST students", "post matric", "Jnanabhumi"],
    sourceName: "Ministry of Tribal Affairs and Andhra Pradesh Jnanabhumi",
    sourceLink: "https://tribal.nic.in/Scholarship.aspx",
    verifiedAt: new Date("2026-12-17T00:00:00.000Z"),
  },
  "indira-gandhi-national-old-age-pension-scheme": {
    category: "Pension",
    beneficiaries: ["Senior Citizens"],
    keywords: ["old age", "senior citizens", "social assistance", "NSAP"],
    sourceName: "National Social Assistance Programme, Ministry of Rural Development",
    sourceLink: "https://nsap.nic.in/",
    verifiedAt: new Date("2026-12-17T00:00:00.000Z"),
  },
  "indira-gandhi-national-disability-pension-scheme": {
    category: "Pension",
    beneficiaries: ["Disabled Persons"],
    keywords: ["disability", "pension", "social assistance", "NSAP"],
    sourceName: "National Social Assistance Programme, Ministry of Rural Development",
    sourceLink: "https://nsap.nic.in/",
    verifiedAt: new Date("2026-12-17T00:00:00.000Z"),
  },
};

async function main() {
  const config = getConfig();
  await mongoose.connect(config.mongodbUri, { serverSelectionTimeoutMS: 10000 });

  for (const scheme of schemes) {
    const classification = classifications[scheme.slug];
    if (!classification) throw new Error(`Missing beneficiary and source metadata for ${scheme.slug}.`);
    await Scheme.updateOne(
      { slug: scheme.slug },
      {
        $set: {
          ...scheme,
          ...classification,
          sourceLink: classification.sourceLink ?? scheme.officialLink,
          status: "Verified",
          verifiedAt: classification.verifiedAt ?? verifiedAt,
          lastUpdated: classification.verifiedAt ?? verifiedAt,
        },
      },
      { upsert: true, runValidators: true },
    );
  }

  console.log(`Seeded ${schemes.length} government scheme records.`);
}

main()
  .catch((error) => {
    console.error("Government scheme seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
