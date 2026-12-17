export const tribalTopicIds = [
  "welfare",
  "education",
  "hostels",
  "healthNutrition",
  "farmerSupport",
  "forestLivelihood",
  "selfHelpGroups",
  "womenEmpowerment",
  "skills",
  "housingWaterSanitation",
  "roadsInfrastructure",
  "rightsLegal",
] as const;

export type TribalTopicId = (typeof tribalTopicIds)[number];
export type TribalCategory = "Welfare" | "Education" | "Health" | "Livelihood" | "Empowerment" | "Infrastructure" | "Rights";

export interface TribalTopic {
  id: TribalTopicId;
  category: TribalCategory;
}

export const tribalSupportService = {
  async getTopics(): Promise<TribalTopic[]> {
    return [];
  },
};
