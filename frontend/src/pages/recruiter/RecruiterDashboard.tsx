import React, { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/use-auth';
import { 
  Briefcase, 
  Users, 
  FileText, 
  CheckCircle, 
  Sparkles,
  RefreshCw, 
  AlertCircle, 
  Search, 
  Phone, 
  Mail, 
  Calendar,
  Layers,
  CheckCircle2,
  X,
  Play,
  PlusCircle
} from 'lucide-react';
import { apiFetch } from '../../lib/api-client';

interface DashboardStats {
  totalJobs: number;
  totalApplications: number;
  averageMatchScore: number;
  topSkillsRequested: { skillName: string; count: number }[];
  matchDistribution: { excellent: number; good: number; average: number; poor: number };
}

interface JobSkill {
  name: string;
  weight: number;
}

interface Job {
  id: string;
  title: string;
  description: string;
  minExperienceYears: number;
  location: string;
  status: string;
  createdAt: string;
  requiredSkills?: JobSkill[];
}

interface CandidateSummary {
  id: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  fileName: string;
  status: string;
  uploadedAt: string;
  skills: string[];
}

interface CandidateDetail {
  id: string;
  fileName: string;
  status: string;
  parsedName: string;
  parsedEmail: string;
  parsedPhone: string;
  education: { degree: string; institution: string; year: string }[];
  experience: { role: string; company: string; duration: string; description: string }[];
  skills: string[];
  uploadedAt: string;
}

interface RankedCandidate {
  applicationId: string;
  candidateName: string;
  matchPercentage: number;
  rankPosition: number;
  matchedSkills: string[];
  missingSkills: string[];
  aiSummary: string;
}

export const RecruiterDashboard: React.FC = () => {
  const { user } = useAuth();
  
  // Tabs state
  const [activeTab, setActiveTab] = useState<'jobs' | 'candidates' | 'match'>('jobs');
  
  // API states
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [candidates, setCandidates] = useState<CandidateSummary[]>([]);
  
  // Loading & Error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search states
  const [jobSearch, setJobSearch] = useState('');
  const [candidateSearch, setCandidateSearch] = useState('');

  // Selected details modal state
  const [selectedResumeId, setSelectedResumeId] = useState<string | null>(null);
  const [candidateDetail, setCandidateDetail] = useState<CandidateDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Matching panel state
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const [rankedCandidates, setRankedCandidates] = useState<RankedCandidate[]>([]);
  const [calculatingMatch, setCalculatingMatch] = useState(false);
  const [matchError, setMatchError] = useState<string | null>(null);

  // Load baseline statistics and data
  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [statsData, jobsData, candidatesData] = await Promise.all([
        apiFetch<DashboardStats>('/analytics/dashboard').catch(() => null), // fail gracefully if no data yet
        apiFetch<Job[]>('/jobs'),
        apiFetch<CandidateSummary[]>('/resumes')
      ]);

      setStats(statsData);
      setJobs(jobsData);
      setCandidates(candidatesData);

      if (jobsData.length > 0 && !selectedJobId) {
        setSelectedJobId(jobsData[0].id);
      }
    } catch (err: any) {
      console.error(err);
      setError('Failed to load recruiter data. Please verify the backend status.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Fetch candidate full details on click
  const handleViewCandidate = async (resumeId: string) => {
    setSelectedResumeId(resumeId);
    setLoadingDetail(true);
    try {
      const details = await apiFetch<CandidateDetail>(`/resumes/${resumeId}`);
      setCandidateDetail(details);
    } catch (err) {
      console.error(err);
      alert('Failed to retrieve candidate profile details.');
      setSelectedResumeId(null);
    } finally {
      setLoadingDetail(false);
    }
  };

  // Trigger matching algorithm
  const handleTriggerMatching = async (jobId: string) => {
    setCalculatingMatch(true);
    setMatchError(null);
    try {
      // 1. Post to match endpoint
      await apiFetch(`/jobs/${jobId}/match`, { method: 'POST' });
      
      // 2. Fetch ranked results
      const rankings = await apiFetch<RankedCandidate[]>(`/jobs/${jobId}/candidates/ranked`);
      setRankedCandidates(rankings);

      // Refresh dashboard stats
      const statsData = await apiFetch<DashboardStats>('/analytics/dashboard').catch(() => null);
      if (statsData) setStats(statsData);
    } catch (err: any) {
      console.error(err);
      setMatchError(err.message || 'Failed to compute matches. Ensure applications exist for this job.');
      setRankedCandidates([]);
    } finally {
      setCalculatingMatch(false);
    }
  };

  // Fetch matches automatically when selected job changes in match tab
  useEffect(() => {
    if (activeTab === 'match' && selectedJobId) {
      // Fetch currently stored rankings first
      apiFetch<RankedCandidate[]>(`/jobs/${selectedJobId}/candidates/ranked`)
        .then(rankings => setRankedCandidates(rankings))
        .catch(() => setRankedCandidates([]));
    }
  }, [selectedJobId, activeTab]);

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
    } catch (e) {
      return dateStr;
    }
  };

  if (loading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <RefreshCw className="h-8 w-8 text-primary animate-spin" />
      </div>
    );
  }

  // Filter jobs and candidates
  const filteredJobs = jobs.filter(job => 
    job.title.toLowerCase().includes(jobSearch.toLowerCase()) ||
    job.location.toLowerCase().includes(jobSearch.toLowerCase())
  );

  const filteredCandidates = candidates.filter(cand => 
    cand.candidateName.toLowerCase().includes(candidateSearch.toLowerCase()) ||
    cand.skills.some(s => s.toLowerCase().includes(candidateSearch.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground animate-fade-in">
            Recruiter Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Welcome back, {user?.fullName}. Here is your talent pipeline summary.
          </p>
        </div>
        <button
          onClick={loadData}
          className="flex items-center gap-1.5 py-2 px-3 rounded-lg border border-border bg-card text-muted-foreground hover:bg-secondary/40 transition-colors text-xs font-semibold self-start"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh Data</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          <span>{error}</span>
        </div>
      )}

      {/* Grid Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Active Job Postings', val: stats?.totalJobs ?? jobs.length, change: 'Total positions listed', icon: Briefcase, color: 'text-primary' },
          { label: 'Total Applications', val: stats?.totalApplications ?? 0, change: 'Submissions across all roles', icon: Users, color: 'text-primary' },
          { label: 'Avg Match Percentage', val: stats?.averageMatchScore ? `${stats.averageMatchScore}%` : 'N/A', change: 'Candidate compatibility rating', icon: Sparkles, color: 'text-primary' },
          { label: 'Evaluation Pipeline', val: stats?.totalApplications ? `${stats.matchDistribution.excellent} Excellent` : '0 matches', change: 'Matches scoring >= 80%', icon: CheckCircle, color: 'text-primary' },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="p-6 rounded-xl glass-card border border-border relative overflow-hidden group hover:border-primary/20 transition-all duration-300">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    {stat.label}
                  </p>
                  <p className="text-3xl font-heading font-bold text-foreground">
                    {stat.val}
                  </p>
                </div>
                <div className={`p-2.5 rounded-lg bg-secondary border border-border/40 ${stat.color} group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-4 font-medium">
                {stat.change}
              </p>
            </div>
          );
        })}
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-border">
        <div className="flex gap-6">
          {[
            { id: 'jobs', label: 'Available Job Positions', count: jobs.length },
            { id: 'candidates', label: 'Candidates', count: candidates.length },
            { id: 'match', label: 'Candidate Match Request', count: null },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-3.5 text-sm font-semibold border-b-2 transition-all duration-200 ${
                activeTab === tab.id
                  ? 'border-primary text-primary font-bold'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== null && (
                <span className="ml-1.5 px-2 py-0.5 rounded-full bg-secondary text-[10px] text-primary border border-border/40">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="min-h-[300px]">
        {/* TAB 1: AVAILABLE JOBS */}
        {activeTab === 'jobs' && (
          <div className="space-y-4 animate-fade-in">
            {/* Search and Action */}
            <div className="flex items-center justify-between gap-4">
              <div className="relative max-w-sm flex-1">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  value={jobSearch}
                  onChange={(e) => setJobSearch(e.target.value)}
                  placeholder="Search jobs..."
                  className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-[#FFFFFF] text-xs text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                />
              </div>
              <a
                href="/recruiter/jobs/create"
                className="py-2 px-4 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-semibold flex items-center gap-1.5 shrink-0 shadow-md transition-colors"
              >
                <PlusCircle className="h-4 w-4" />
                <span>Post a Job</span>
              </a>
            </div>

            {filteredJobs.length === 0 ? (
              <div className="p-8 rounded-xl glass-card text-center border-dashed border-2 border-border/40 py-12">
                <Briefcase className="h-8 w-8 text-muted-foreground mb-3 opacity-40 mx-auto" />
                <p className="text-xs text-muted-foreground">No posted job titles found matching filters.</p>
              </div>
            ) : (
              <div className="p-6 rounded-xl glass-card border border-border overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      <th className="py-3">Job Title</th>
                      <th className="py-3">Location</th>
                      <th className="py-3">Required Skills</th>
                      <th className="py-3">Min Experience</th>
                      <th className="py-3">Status</th>
                      <th className="py-3">Created Date</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm divide-y divide-border/60">
                    {filteredJobs.map((job) => (
                      <tr key={job.id} className="text-foreground hover:bg-[#F0F0F0]/40">
                        <td className="py-3.5 font-semibold text-foreground">{job.title}</td>
                        <td className="py-3.5 text-muted-foreground">{job.location}</td>
                        <td className="py-3.5">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {job.requiredSkills && job.requiredSkills.map((s, idx) => (
                              <span key={idx} className="px-1.5 py-0.5 rounded bg-secondary/50 text-secondary-foreground text-[10px] border border-border/30">
                                {s.name}
                              </span>
                            ))}
                            {(!job.requiredSkills || job.requiredSkills.length === 0) && (
                              <span className="text-xs text-muted-foreground italic">None</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 text-muted-foreground">{job.minExperienceYears} years</td>
                        <td className="py-3.5">
                          <span className="px-2 py-0.5 rounded bg-secondary text-primary border border-border/40 text-xs font-semibold">
                            {job.status}
                          </span>
                        </td>
                        <td className="py-3.5 text-muted-foreground">{formatDate(job.createdAt)}</td>
                        <td className="py-3.5 text-right">
                          <button
                            onClick={() => {
                              setSelectedJobId(job.id);
                              setActiveTab('match');
                            }}
                            className="py-1.5 px-3 rounded bg-secondary hover:bg-secondary/80 border border-border text-foreground font-semibold text-xs flex items-center gap-1 ml-auto"
                          >
                            <Play className="h-3 w-3 text-primary fill-primary" />
                            <span>Evaluate Matches</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CANDIDATES */}
        {activeTab === 'candidates' && (
          <div className="space-y-4 animate-fade-in">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={candidateSearch}
                onChange={(e) => setCandidateSearch(e.target.value)}
                placeholder="Search candidates by name, skills..."
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-[#FFFFFF] text-xs text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>

            {filteredCandidates.length === 0 ? (
              <div className="p-8 rounded-xl glass-card text-center border-dashed border-2 border-border/40 py-12">
                <Users className="h-8 w-8 text-muted-foreground mb-3 opacity-40 mx-auto" />
                <p className="text-xs text-muted-foreground">No candidate resumes found in database matching filters.</p>
              </div>
            ) : (
              <div className="p-6 rounded-xl glass-card border border-border overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      <th className="py-3">Candidate Name</th>
                      <th className="py-3">Email</th>
                      <th className="py-3">Phone</th>
                      <th className="py-3">Parsed Skills</th>
                      <th className="py-3">Resume File</th>
                      <th className="py-3">Uploaded Date</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm divide-y divide-border/60">
                    {filteredCandidates.map((cand) => (
                      <tr key={cand.id} className="text-foreground hover:bg-[#F0F0F0]/40">
                        <td className="py-3.5 font-semibold text-foreground">{cand.candidateName}</td>
                        <td className="py-3.5 text-muted-foreground">{cand.candidateEmail}</td>
                        <td className="py-3.5 text-muted-foreground">{cand.candidatePhone || 'N/A'}</td>
                        <td className="py-3.5">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {cand.skills.slice(0, 4).map((s, idx) => (
                              <span key={idx} className="px-1.5 py-0.5 rounded bg-secondary/50 text-secondary-foreground text-[10px] border border-border/30">
                                {s}
                              </span>
                            ))}
                            {cand.skills.length > 4 && (
                              <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[10px] border border-primary/20">
                                +{cand.skills.length - 4} more
                              </span>
                            )}
                            {cand.skills.length === 0 && (
                              <span className="text-xs text-muted-foreground italic">None detected</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 text-muted-foreground truncate max-w-[120px]" title={cand.fileName}>
                          {cand.fileName}
                        </td>
                        <td className="py-3.5 text-muted-foreground">{formatDate(cand.uploadedAt)}</td>
                        <td className="py-3.5 text-right">
                          <button
                            onClick={() => handleViewCandidate(cand.id)}
                            className="py-1 px-2.5 rounded bg-secondary border border-border text-foreground hover:bg-secondary/80 transition-colors text-xs font-semibold ml-auto"
                          >
                            View Profile
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CANDIDATE MATCH REQUEST */}
        {activeTab === 'match' && (
          <div className="space-y-6 animate-fade-in">
            {/* Selection Panel */}
            <div className="p-6 rounded-xl glass-card border border-border space-y-4">
              <h3 className="text-md font-heading font-semibold text-foreground flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary animate-pulse" />
                <span>Trigger Deterministic AI Matching</span>
              </h3>
              
              <div className="flex flex-col sm:flex-row items-end gap-4">
                <div className="flex-1 space-y-1.5 w-full">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Select Target Job Title
                  </label>
                  <select
                    value={selectedJobId}
                    onChange={(e) => setSelectedJobId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg border border-border bg-[#FFFFFF] text-foreground text-xs focus:outline-none focus:border-primary"
                  >
                    <option value="" disabled>-- Choose Job Position --</option>
                    {jobs.map(j => (
                      <option key={j.id} value={j.id}>{j.title} ({j.location})</option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  disabled={!selectedJobId || calculatingMatch}
                  onClick={() => handleTriggerMatching(selectedJobId)}
                  className="py-2.5 px-5 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-semibold flex items-center gap-2 shrink-0 w-full sm:w-auto justify-center disabled:opacity-50"
                >
                  {calculatingMatch ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      <span>Computing match scores...</span>
                    </>
                  ) : (
                    <>
                      <Layers className="h-3.5 w-3.5" />
                      <span>Calculate & Rank Candidates</span>
                    </>
                  )}
                </button>
              </div>

              {matchError && (
                <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{matchError}</span>
                </div>
              )}
            </div>

            {/* Results Grid */}
            <div className="space-y-4">
              <h3 className="text-lg font-heading font-semibold text-foreground flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                <span>Ranked Candidates Pipeline</span>
              </h3>

              {rankedCandidates.length === 0 ? (
                <div className="p-8 rounded-xl glass-card text-center border-dashed border-2 border-border/40 py-12">
                  <Sparkles className="h-8 w-8 text-muted-foreground mb-3 opacity-40 mx-auto" />
                  <p className="text-xs text-muted-foreground">
                    Select a job title and trigger ranking to display candidate compatibility matching results.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {rankedCandidates.map((cand, index) => (
                    <div 
                      key={cand.applicationId}
                      className="p-6 rounded-xl glass-card border border-border flex flex-col md:flex-row justify-between gap-6 hover:border-primary/10 transition-all duration-300 animate-scale-up"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className="space-y-3 flex-1">
                        {/* Name and Rank */}
                        <div className="flex items-center gap-3">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20 text-primary font-bold text-xs">
                            {cand.rankPosition}
                          </span>
                          <h4 className="text-md font-heading font-semibold text-foreground">
                            {cand.candidateName}
                          </h4>
                        </div>

                        {/* AI Summary feedback */}
                        <p className="text-xs text-muted-foreground font-medium leading-relaxed bg-secondary/15 p-3 rounded-lg border border-border/40">
                          {cand.aiSummary}
                        </p>

                        {/* Skill Overlaps */}
                        <div className="grid grid-cols-2 gap-4 pt-1">
                          <div className="space-y-1">
                            <span className="text-[10px] font-semibold text-primary uppercase tracking-wide block">Matched Skills</span>
                            <div className="flex flex-wrap gap-1">
                              {cand.matchedSkills.map((s, idx) => (
                                <span key={idx} className="px-1.5 py-0.5 rounded bg-secondary text-primary border border-border/40 text-[10px]">
                                  {s}
                                </span>
                              ))}
                              {cand.matchedSkills.length === 0 && (
                                <span className="text-[10px] text-muted-foreground italic">None matched</span>
                              )}
                            </div>
                          </div>
                          
                          <div className="space-y-1">
                            <span className="text-[10px] font-semibold text-destructive uppercase tracking-wide block">Missing Skills</span>
                            <div className="flex flex-wrap gap-1">
                              {cand.missingSkills.map((s, idx) => (
                                <span key={idx} className="px-1.5 py-0.5 rounded bg-destructive/10 text-destructive border border-destructive/20 text-[10px]">
                                  {s}
                                </span>
                              ))}
                              {cand.missingSkills.length === 0 && (
                                <span className="text-[10px] text-muted-foreground italic">None missing</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Match percentage meter */}
                      <div className="flex flex-row md:flex-col items-center justify-center shrink-0 border-l border-border/40 md:pl-6 gap-2">
                        <div className="relative flex items-center justify-center h-20 w-20">
                          {/* Radial Progress SVG */}
                          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                            <path
                              className="text-[#F0F0F0]"
                              strokeWidth="3.5"
                              stroke="currentColor"
                              fill="none"
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                            <path
                              className={`transition-all duration-1000 ${
                                cand.matchPercentage >= 75 ? 'text-[#4A90E2]' : cand.matchPercentage >= 50 ? 'text-[#A9C9EA]' : 'text-[#D9EAF7]'
                              }`}
                              strokeDasharray={`${cand.matchPercentage}, 100`}
                              strokeWidth="3.5"
                              strokeLinecap="round"
                              stroke="currentColor"
                              fill="none"
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                          </svg>
                          <span className="absolute text-sm font-heading font-extrabold text-foreground">
                            {Math.round(cand.matchPercentage)}%
                          </span>
                        </div>
                        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">Compatibility</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Candidate Profile Detail Modal */}
      {selectedResumeId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl rounded-xl border border-border bg-card p-6 shadow-xl animate-scale-up max-h-[85vh] overflow-y-auto">
            {loadingDetail ? (
              <div className="flex h-48 items-center justify-center">
                <RefreshCw className="h-6 w-6 text-primary animate-spin" />
              </div>
            ) : candidateDetail ? (
              <div className="space-y-6">
                {/* Header */}
                <div className="flex justify-between items-start border-b border-border pb-4">
                  <div className="space-y-1">
                    <h3 className="text-xl font-heading font-bold text-foreground">
                      {candidateDetail.parsedName}
                    </h3>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5" />
                      <span>Resume file: {candidateDetail.fileName}</span>
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedResumeId(null)}
                    className="p-1 rounded-md hover:bg-secondary/40 text-muted-foreground transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Contact info grid */}
                <div className="grid grid-cols-2 gap-4 text-xs bg-secondary/15 p-3 rounded-lg border border-border/40">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-3.5 w-3.5 text-primary/75" />
                    <span className="font-semibold text-foreground truncate">{candidateDetail.parsedEmail}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-3.5 w-3.5 text-primary/75" />
                    <span className="font-semibold text-foreground">{candidateDetail.parsedPhone || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground col-span-2">
                    <Calendar className="h-3.5 w-3.5 text-primary/75" />
                    <span>Uploaded on: <strong className="text-foreground">{formatDate(candidateDetail.uploadedAt)}</strong></span>
                  </div>
                </div>

                {/* Skills Section */}
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Detected Skills</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {candidateDetail.skills.map((s, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20 text-xs font-medium">
                        {s}
                      </span>
                    ))}
                    {candidateDetail.skills.length === 0 && (
                      <span className="text-xs text-muted-foreground italic">No skills detected</span>
                    )}
                  </div>
                </div>

                {/* Experience */}
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Professional Experience</h4>
                  <div className="space-y-4">
                    {candidateDetail.experience.map((exp, idx) => (
                      <div key={idx} className="border-l-2 border-border pl-4 space-y-1">
                        <div className="flex justify-between items-start text-xs">
                          <h5 className="font-semibold text-foreground">{exp.role}</h5>
                          <span className="text-muted-foreground font-mono text-[10px]">{exp.duration}</span>
                        </div>
                        <p className="text-xs text-primary/80 font-medium">{exp.company}</p>
                        <p className="text-xs text-muted-foreground leading-relaxed pt-1">{exp.description}</p>
                      </div>
                    ))}
                    {candidateDetail.experience.length === 0 && (
                      <span className="text-xs text-muted-foreground italic">No experience records available.</span>
                    )}
                  </div>
                </div>

                {/* Education */}
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Education</h4>
                  <div className="space-y-3">
                    {candidateDetail.education.map((edu, idx) => (
                      <div key={idx} className="border-l-2 border-border pl-4 space-y-1">
                        <div className="flex justify-between items-start text-xs">
                          <h5 className="font-semibold text-foreground">{edu.degree}</h5>
                          <span className="text-muted-foreground font-mono text-[10px]">{edu.year}</span>
                        </div>
                        <p className="text-xs text-primary font-medium">{edu.institution}</p>
                      </div>
                    ))}
                    {candidateDetail.education.length === 0 && (
                      <span className="text-xs text-muted-foreground italic">No education records available.</span>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-muted-foreground">Error loading details.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
