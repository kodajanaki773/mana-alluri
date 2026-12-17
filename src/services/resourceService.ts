export type ResourceCategory = "Education" | "Healthcare" | "Employment" | "Agriculture";

export interface PublicResource {
  id: string;
  title: string;
  description: string;
  category: ResourceCategory;
  sourceUrl?: string;
  lastVerified?: string;
}

const verifiedResources: PublicResource[] = [];

export const resourceService = {
  async getAll(): Promise<PublicResource[]> { return verifiedResources; },
  async getByCategory(category: ResourceCategory): Promise<PublicResource[]> {
    return verifiedResources.filter((resource) => resource.category === category);
  },
  async search(query: string): Promise<PublicResource[]> {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return verifiedResources;
    return verifiedResources.filter((resource) =>
      `${resource.title} ${resource.description} ${resource.category}`.toLowerCase().includes(normalized),
    );
  },
};
