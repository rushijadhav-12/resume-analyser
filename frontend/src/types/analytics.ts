export interface SkillCount {
  skillName: string;
  count: number;
}

export interface MatchDistribution {
  excellent: number;
  good: number;
  average: number;
  poor: number;
}

export interface RecruiterDashboardStats {
  totalJobs: number;
  totalApplications: number;
  averageMatchScore: number;
  topSkillsRequested: SkillCount[];
  matchDistribution: MatchDistribution;
}
