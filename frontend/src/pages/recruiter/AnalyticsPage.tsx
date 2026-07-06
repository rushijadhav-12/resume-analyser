import React, { useEffect, useState } from 'react';
import { TrendingUp, BarChart2, RefreshCw, AlertCircle } from 'lucide-react';
import { apiFetch } from '../../lib/api-client';

interface DashboardStats {
  totalJobs: number;
  totalApplications: number;
  averageMatchScore: number;
  topSkillsRequested: { skillName: string; count: number }[];
  matchDistribution: { excellent: number; good: number; average: number; poor: number };
}

export const AnalyticsPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        setError(null);
        const data = await apiFetch<DashboardStats>('/analytics/dashboard');
        setStats(data);
      } catch (err: any) {
        console.error(err);
        setError('Failed to load analytics data.');
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <RefreshCw className="h-8 w-8 text-primary animate-spin" />
      </div>
    );
  }

  const maxSkillCount = stats?.topSkillsRequested.length 
    ? Math.max(...stats.topSkillsRequested.map(s => s.count)) 
    : 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
          Analytics Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">
          Real-time metrics on matching quality, top requested skills, and screening distribution.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          <span>{error}</span>
        </div>
      )}

      {stats && (
        <div className="grid gap-6 md:grid-cols-2">
          {/* Top Skills Demand */}
          <div className="p-6 rounded-xl glass-card border border-border flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-md font-heading font-semibold text-foreground flex items-center gap-2 border-b border-border pb-3">
                <BarChart2 className="h-5 w-5 text-primary" />
                <span>Top Technical Skills Requested</span>
              </h3>
              
              {stats.topSkillsRequested.length === 0 ? (
                <p className="text-xs text-muted-foreground italic py-8 text-center">No skills requested yet. Post a job to see skills analytics.</p>
              ) : (
                <div className="space-y-4">
                  {stats.topSkillsRequested.map((skill, i) => {
                    const widthPercent = (skill.count / maxSkillCount) * 100;
                    return (
                      <div key={i} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-foreground">
                          <span>{skill.skillName}</span>
                          <span>{skill.count} {skill.count === 1 ? 'Job' : 'Jobs'}</span>
                        </div>
                        <div className="w-full bg-[#F0F0F0] rounded-full h-2 overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-primary to-[#A9C9EA] h-full rounded-full transition-all duration-500"
                            style={{ width: `${widthPercent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <p className="text-[10px] text-muted-foreground mt-6 font-medium">
              Based on skill requirements defined in posted jobs.
            </p>
          </div>

          {/* Match Distribution */}
          <div className="p-6 rounded-xl glass-card border border-border flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-md font-heading font-semibold text-foreground flex items-center gap-2 border-b border-border pb-3">
                <TrendingUp className="h-5 w-5 text-primary" />
                <span>Candidate Match Quality Distribution</span>
              </h3>
              
              <div className="space-y-3 pt-2">
                {[
                  { label: 'Excellent (>= 80%)', count: stats.matchDistribution.excellent, color: 'bg-[#4A90E2]' },
                  { label: 'Good (60% - 79%)', count: stats.matchDistribution.good, color: 'bg-[#A9C9EA]' },
                  { label: 'Average (40% - 59%)', count: stats.matchDistribution.average, color: 'bg-[#D9EAF7]' },
                  { label: 'Poor (< 40%)', count: stats.matchDistribution.poor, color: 'bg-[#F0F0F0]' },
                ].map((item, idx) => {
                  const total = stats.totalApplications || 1;
                  const percent = Math.round((item.count / total) * 100);
                  return (
                    <div key={idx} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <span className={`h-2.5 w-2.5 rounded-full ${item.color} border border-border/40`} />
                        <span>{item.label}</span>
                      </div>
                      <div className="flex items-center gap-4 text-muted-foreground font-medium">
                        <span>{item.count} candidates</span>
                        <span className="w-10 text-right text-foreground font-semibold">{percent}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground mt-6 font-medium">
              Calculated across all applicant evaluations.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
