import React, { useEffect, useState } from 'react';
import { Search, MapPin, Award, AlertCircle, CheckCircle, RefreshCw, FileText, Briefcase } from 'lucide-react';
import { apiFetch } from '../../lib/api-client';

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

interface ResumeSummary {
  id: string;
  fileName: string;
  status: string;
  uploadedAt: string;
}

export const ApplyJobPage: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [resumes, setResumes] = useState<ResumeSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
    } catch (e) {
      return dateStr;
    }
  };
  
  // Application modal state
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const [isApplying, setIsApplying] = useState(false);
  const [applySuccess, setApplySuccess] = useState<string | null>(null);
  const [applyError, setApplyError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError(null);
        const [jobsData, resumesData] = await Promise.all([
          apiFetch<Job[]>('/jobs'),
          apiFetch<ResumeSummary[]>('/resumes/me')
        ]);
        setJobs(jobsData);
        setResumes(resumesData);
        if (resumesData.length > 0) {
          setSelectedResumeId(resumesData[0].id);
        }
      } catch (err: any) {
        console.error(err);
        setError('Failed to load jobs list. Please ensure the backend is running.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleApplyClick = (job: Job) => {
    setSelectedJob(job);
    setApplySuccess(null);
    setApplyError(null);
    if (resumes.length > 0 && !selectedResumeId) {
      setSelectedResumeId(resumes[0].id);
    }
  };

  const handleConfirmApply = async () => {
    if (!selectedJob || !selectedResumeId) return;
    setIsApplying(true);
    setApplyError(null);
    setApplySuccess(null);
    try {
      await apiFetch(`/jobs/${selectedJob.id}/apply`, {
        method: 'POST',
        body: { resumeId: selectedResumeId }
      });
      setApplySuccess(`Successfully applied for the "${selectedJob.title}" position!`);
      // Close modal after a short delay
      setTimeout(() => {
        setSelectedJob(null);
        setApplySuccess(null);
      }, 3000);
    } catch (err: any) {
      console.error(err);
      setApplyError(err.message || 'Failed to submit application. You might have already applied.');
    } finally {
      setIsApplying(false);
    }
  };

  const filteredJobs = jobs.filter(job => 
    job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    job.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    job.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (job.requiredSkills && job.requiredSkills.some(s => s.name.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  if (loading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <RefreshCw className="h-8 w-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground animate-fade-in">
          Browse Open Positions
        </h1>
        <p className="text-sm text-muted-foreground">
          Find matching roles and submit your parsed resume for automatic matching.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          <span>{error}</span>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative max-w-md animate-fade-in" style={{ animationDelay: '100ms' }}>
        <Search className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search jobs by title, skills, location..."
          className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-[#FFFFFF] text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200"
        />
      </div>

      {/* Jobs List */}
      {filteredJobs.length === 0 ? (
        <div className="p-8 rounded-xl glass-card text-center border-2 border-dashed border-border/40 py-12">
          <Briefcase className="h-10 w-10 text-muted-foreground mb-3 opacity-40 mx-auto" />
          <p className="text-sm font-semibold text-foreground">No open positions found</p>
          <p className="text-xs text-muted-foreground mt-1">
            {searchQuery ? 'Try adjusting your search filters.' : 'Recruiters have not posted any jobs yet.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredJobs.map((job, i) => (
            <div 
              key={job.id} 
              className="p-6 rounded-xl glass-card flex flex-col justify-between h-full border border-border hover:border-primary/20 transition-all duration-300 animate-fade-in"
              style={{ animationDelay: `${i * 50 + 150}ms` }}
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-heading font-semibold text-foreground">
                    {job.title}
                  </h3>
                  <span className="px-2 py-0.5 rounded bg-secondary text-primary border border-border/40 text-xs font-semibold">
                    {job.status}
                  </span>
                </div>
                
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground font-medium">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{job.location}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Award className="h-3.5 w-3.5" />
                    <span>{job.minExperienceYears}+ years experience</span>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground line-clamp-3">
                  {job.description}
                </p>

                {job.requiredSkills && job.requiredSkills.length > 0 && (
                  <div className="pt-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Required Skills:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {job.requiredSkills.map((s, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded bg-secondary/40 text-secondary-foreground text-xs border border-border/30">
                          {s.name} (w: {s.weight})
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => handleApplyClick(job)}
                className="mt-6 w-full py-2.5 rounded-lg border border-primary bg-primary/10 text-primary hover:bg-primary hover:text-white font-semibold text-xs transition-all duration-200"
              >
                Apply Now
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Application Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl animate-scale-up">
            <h3 className="text-lg font-heading font-semibold text-foreground mb-4">
              Apply for {selectedJob.title}
            </h3>

            {applySuccess && (
              <div className="mb-4 p-4 rounded-lg bg-secondary/30 border border-border text-primary text-sm flex items-center gap-2">
                <CheckCircle className="h-5 w-5 shrink-0" />
                <span>{applySuccess}</span>
              </div>
            )}

            {applyError && (
              <div className="mb-4 p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center gap-2">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{applyError}</span>
              </div>
            )}

            {resumes.length === 0 ? (
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-secondary/50 border border-border text-secondary-foreground text-sm flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <span>You need to upload a resume first before applying.</span>
                </div>
                <div className="flex gap-3 justify-end mt-6">
                  <button
                    onClick={() => setSelectedJob(null)}
                    className="px-4 py-2 rounded-lg border border-border hover:bg-muted text-foreground text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <a
                    href="/candidate/resume/upload"
                    className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold flex items-center justify-center"
                  >
                    Upload Resume
                  </a>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block">
                  Select Resume to Submit
                </label>
                <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                  {resumes.map((res) => (
                    <label 
                      key={res.id} 
                      className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all duration-150 ${
                        selectedResumeId === res.id 
                          ? 'border-primary bg-primary/5 text-foreground' 
                          : 'border-border bg-[#F0F0F0]/50 text-muted-foreground hover:bg-[#D9EAF7]/50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input 
                          type="radio" 
                          name="selectedResume" 
                          value={res.id}
                          checked={selectedResumeId === res.id}
                          onChange={() => setSelectedResumeId(res.id)}
                          className="text-primary focus:ring-primary"
                        />
                        <div className="text-left">
                          <p className="text-xs font-semibold truncate max-w-[200px]">{res.fileName}</p>
                          <p className="text-[10px] text-muted-foreground">Uploaded: {formatDate(res.uploadedAt)}</p>
                        </div>
                      </div>
                      <FileText className="h-4 w-4 opacity-50" />
                    </label>
                  ))}
                </div>

                <div className="flex gap-3 justify-end mt-6">
                  <button
                    onClick={() => setSelectedJob(null)}
                    disabled={isApplying}
                    className="px-4 py-2 rounded-lg border border-border hover:bg-muted text-foreground text-xs font-semibold disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmApply}
                    disabled={isApplying || !selectedResumeId || !!applySuccess}
                    className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-semibold flex items-center gap-2 disabled:opacity-50"
                  >
                    {isApplying ? (
                      <>
                        <RefreshCw className="h-3 w-3 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <span>Submit Application</span>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
