import {
  educationInstitutions,
  educationScholarships,
  type InstitutionRecord,
  type ScholarshipRecord,
} from "../data/educationRecords";

export interface EducationRecords {
  institutions: InstitutionRecord[];
  scholarships: ScholarshipRecord[];
}

export const educationService = {
  async getEducationRecords(): Promise<EducationRecords> {
    return {
      institutions: educationInstitutions,
      scholarships: educationScholarships,
    };
  },
};
