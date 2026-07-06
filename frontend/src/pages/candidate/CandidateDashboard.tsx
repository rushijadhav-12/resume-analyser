import React, { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/use-auth';
import { FileText, Briefcase, Sparkles, CheckCircle2, RefreshCw, AlertCircle } from 'lucide-react';
import { apiFetch } from '../../lib/api-client';

interface ResumeSummary {
  id: string;
  fileName: string;
  status: string;
  uploadedAt: string;
}

interface ApplicationSummary {
  applicationId: string;
  jobId: string;
  jobTitle: string;
  jobLocation: string;
  resumeFileName: string;
  status: string;
  appliedAt: string;
  matchPercentage: number | null;
}

interface ResumeInsights {
  resumeId: string;
  missingSkills: string[];
  missingKeywords: string[];
  improvementSuggestions: string;
  generatedAt: string;
}

export const CandidateDashboard: React.FC = () => {
  const { user } = useAuth();
  const [resumes, setResumes] = useState<ResumeSummary[]>([]);
  const [applications, setApplications] = useState<ApplicationSummary[]>([]);
  const [insights, setInsights] = useState<ResumeInsights | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch resumes and applications in parallel
        const [resumesData, appsData] = await Promise.all([
          apiFetch<ResumeSummary[]>('/resumes/me'),
          apiFetch<ApplicationSummary[]>('/jobs/my-applications')
        ]);
        
        setResumes(resumesData);
        setApplications(appsData);

        // Fetch insights for the latest resume if available
        if (resumesData.length > 0) {
          try {
            const latestResumeId = resumesData[0].id;
            const insightsData = await apiFetch<ResumeInsights>(`/resumes/${latestResumeId}/insights`);
            setInsights(insightsData);
          } catch (err) {
            console.warn('No insights found for latest resume:', err);
          }
        }
      } catch (err: any) {
        console.error(err);
        setError('Failed to load dashboard data. Please make sure the backend is running.');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <RefreshCw className="h-8 w-8 text-primary animate-spin" />
      </div>
    );
  }

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
    } catch (e) {
      return dateStr;
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status.toUpperCase()) {
      case 'SHORTLISTED':
        return 'text-primary bg-secondary border-border/40';
      case 'REJECTED':
        return 'text-destructive bg-destructive/10 border-destructive/20';
      case 'SCREENED':
      case 'SCREENING':
        return 'text-primary bg-secondary/70 border-border/30';
      default:
        return 'text-primary bg-secondary/40 border-border/30';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground animate-fade-in">
          Candidate Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">
          Welcome back, {user?.fullName}. Track your resume status and job matches here.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          <span>{error}</span>
        </div>
      )}

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Resumes Count Card */}
        <div className="p-6 rounded-xl glass-card relative overflow-hidden group hover:border-primary/30 transition-all duration-300">
          <div className="flex justify-between items-start">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                My Resumes
              </p>
              <p className="text-2xl font-heading font-bold text-foreground">
                {resumes.length} {resumes.length === 1 ? 'Uploaded' : 'Uploaded'}
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-secondary text-primary border border-border/40 group-hover:scale-110 transition-transform duration-300">
              <FileText className="h-5 w-5" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-4 font-medium truncate">
            {resumes.length > 0 ? `Primary: ${resumes[0].fileName}` : 'No resume uploaded yet'}
          </p>
        </div>

        {/* Applications Count Card */}
        <div className="p-6 rounded-xl glass-card relative overflow-hidden group hover:border-primary/30 transition-all duration-300">
          <div className="flex justify-between items-start">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Applications
              </p>
              <p className="text-2xl font-heading font-bold text-foreground">
                {applications.length} Submitted
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-secondary text-primary border border-border/40 group-hover:scale-110 transition-transform duration-300">
              <Briefcase className="h-5 w-5" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-4 font-medium truncate">
            {applications.length > 0 
              ? `${applications.filter(a => a.status === 'SHORTLISTED').length} shortlisted, ${applications.filter(a => a.status === 'REJECTED').length} rejected`
              : 'Apply to jobs to see submissions'}
          </p>
        </div>

        {/* AI Optimization Card */}
        <div className="p-6 rounded-xl glass-card relative overflow-hidden group hover:border-primary/30 transition-all duration-300">
          <div className="flex justify-between items-start">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                AI Optimization
              </p>
              <p className="text-2xl font-heading font-bold text-foreground">
                {insights ? `${insights.missingSkills.length === 0 ? 'Fully' : '90%'} Rated` : 'N/A'}
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-secondary text-primary border border-border/40 group-hover:scale-110 transition-transform duration-300">
              <Sparkles className="h-5 w-5" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-4 font-medium truncate">
            {insights 
              ? `${insights.missingSkills.length} recommendation suggestions` 
              : 'Upload resume to generate insights'}
          </p>
        </div>
      </div>

      {/* Insights Suggestion Panel */}
      {insights && (
        <div className="p-6 rounded-xl glass-card border border-primary/10 bg-secondary/15">
          <h3 className="text-md font-heading font-semibold text-foreground mb-2 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <span>AI Resume Optimization Insights</span>
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            {insights.improvementSuggestions}
          </p>
          <div className="flex flex-wrap gap-4 text-xs">
            <div>
              <span className="font-semibold text-foreground">Recommended Skills: </span>
              {insights.missingSkills.length > 0 ? insights.missingSkills.map((s, i) => (
                <span key={i} className="inline-block px-2 py-0.5 rounded bg-secondary text-primary border border-border/40 mr-1.5 mt-1">
                  {s}
                </span>
              )) : <span className="text-muted-foreground text-xs">None</span>}
            </div>
            <div>
              <span className="font-semibold text-foreground">Keywords to Add: </span>
              {insights.missingKeywords.length > 0 ? insights.missingKeywords.map((k, i) => (
                <span key={i} className="inline-block px-2 py-0.5 rounded bg-secondary/80 text-primary border border-border/40 mr-1.5 mt-1">
                  {k}
                </span>
              )) : <span className="text-muted-foreground text-xs">None</span>}
            </div>
          </div>
        </div>
      )}

      {/* Main Section */}
      <div className="p-8 rounded-xl glass-card border border-border">
        <h3 className="text-lg font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-primary" />
          <span>Active Submissions</span>
        </h3>
        
        {applications.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center">
            <Briefcase className="h-10 w-10 text-muted-foreground mb-3 opacity-40" />
            <p className="text-sm font-semibold text-foreground">No active job applications</p>
            <p className="text-xs text-muted-foreground mt-1">
              Check out the Browse Jobs tab to search and apply for open positions.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  <th className="py-3">Job Title</th>
                  <th className="py-3">Location</th>
                  <th className="py-3">Match Score</th>
                  <th className="py-3">Status</th>
                  <th className="py-3">Applied Date</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-border/60">
                {applications.map((app, i) => (
                  <tr key={i} className="text-foreground hover:bg-[#F0F0F0]/40 animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
                    <td className="py-3.5 font-medium">{app.jobTitle}</td>
                    <td className="py-3.5 text-muted-foreground">{app.jobLocation}</td>
                    <td className="py-3.5">
                      {app.matchPercentage !== null ? (
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-[#F0F0F0] rounded-full h-1.5 overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${app.matchPercentage >= 75 ? 'bg-[#4A90E2]' : app.matchPercentage >= 50 ? 'bg-[#A9C9EA]' : 'bg-[#D9EAF7]'}`}
                              style={{ width: `${app.matchPercentage}%` }}
                            />
                          </div>
                          <span className="font-semibold text-xs text-foreground">{Math.round(app.matchPercentage)}%</span>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground font-medium">Pending</span>
                      )}
                    </td>
                    <td className="py-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusStyle(app.status)}`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-muted-foreground">{formatDate(app.appliedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
