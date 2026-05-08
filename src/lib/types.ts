export type DevelopmentSource = "permit" | "rezoning" | "plan_commission";

export interface Development {
  id: string;
  source: DevelopmentSource;
  type: string;
  address: string;
  description: string | null;
  cost_usd: number | null;
  ward: number | null;
  issued_at: string | null;
  lng: number;
  lat: number;
}

export interface DevelopmentsFile {
  generatedAt: string;
  count: number;
  developments: Development[];
}

export interface Filters {
  minCost: number;
  showNew: boolean;
  showRenovation: boolean;
}
