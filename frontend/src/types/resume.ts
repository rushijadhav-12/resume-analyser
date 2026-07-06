export interface Education {
  degree: string;
  institution: string;
  year: string;
}

export interface Experience {
  role: string;
  company: string;
  duration: string;
  description: string;
}

export interface Resume {
  id: string;
  userId: string;
  fileName: string;
  fileUrl?: string;
  mimeType: string;
  rawText?: string;
  parsedName?: string;
  parsedEmail?: string;
  parsedPhone?: string;
  education?: Education[];
  experience?: Experience[];
  skills?: string[];
  status: 'PROCESSING' | 'PARSED' | 'FAILED';
  uploadedAt: string;
}

export interface AiInsight {
  id: string;
  resumeId: string;
  missingSkills: string[];
  missingKeywords: string[];
  improvementSuggestions: string;
  providerUsed: string;
  generatedAt: string;
}

export interface MatchResult {
  applicationId: string;
  candidateName: string;
  matchPercentage: number;
  rankPosition: number;
  matchedSkills: string[];
  missingSkills: string[];
  aiSummary: string;
}
