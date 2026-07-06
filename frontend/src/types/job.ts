export interface JobSkill {
  name: string;
  weight: number;
}

export interface Job {
  id: string;
  recruiterId: string;
  title: string;
  description: string;
  minExperienceYears: number;
  location: string;
  status: 'OPEN' | 'CLOSED';
  requiredSkills?: JobSkill[];
  createdAt: string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  candidateId: string;
  resumeId: string;
  status: 'APPLIED' | 'SCREENED' | 'SHORTLISTED' | 'REJECTED';
  appliedAt: string;
}
