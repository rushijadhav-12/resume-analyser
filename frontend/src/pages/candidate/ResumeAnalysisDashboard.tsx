import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiFetch } from '../../lib/api-client';
import { 
  CheckCircle2, 
  AlertCircle, 
  BookOpen, 
  Award, 
  Briefcase, 
  Zap, 
  Target, 
  TrendingUp, 
  BarChart3,
  Loader2
} from 'lucide-react';

interface DashboardData {
  score: number;
  potentialScore: number;
  missingTechSkills: string[];
  missingSoftSkills: string[];
  missingCerts: string[];
  projects: { title: string; desc: string; priority: string }[];
  atsTips: string[];
  strengths: string[];
  weaknesses: string[];
  roadmap: { day: number; title: string; desc: string; priority: string }[];
}

const mockFallbackData: DashboardData = {
  score: 65,
  potentialScore: 92,
  missingTechSkills: ['React', 'Node.js', 'Docker', 'AWS'],
  missingSoftSkills: ['Agile Methodologies', 'Client Communication'],
  missingCerts: ['AWS Certified Developer - Associate', 'React Native Certification'],
  projects: [
    { title: 'E-Commerce App', desc: 'Full-stack app using React, Node, and MongoDB to demonstrate scalable architecture.', priority: 'High' },
    { title: 'Portfolio Website', desc: 'Personal site showing React and UI/UX skills.', priority: 'Medium' }
  ],
  atsTips: [
    'Use standard section headings (Experience, Education, Skills).',
    'Include keywords from the job description exactly as written.',
    'Remove complex formatting like tables and columns.'
  ],
  strengths: ['Strong background in JavaScript', 'Experience with SQL databases', 'Good problem-solving skills'],
  weaknesses: ['Lack of cloud deployment experience', 'No visible projects using modern frameworks'],
  roadmap: [
    { day: 30, title: 'Master React Basics', desc: 'Focus on hooks, context, and state management.', priority: 'High' },
    { day: 60, title: 'Backend & Cloud', desc: 'Learn Node.js basics and deploy an app to AWS.', priority: 'High' },
    { day: 90, title: 'Advanced Topics', desc: 'Learn Docker and CI/CD pipelines.', priority: 'Medium' }
  ]
};

const PriorityBadge = ({ level }: { level: string }) => {
  const colors: Record<string, string> = {
    High: 'bg-red-500/10 text-red-500 border-red-500/20',
    Medium: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    Low: 'bg-blue-500/10 text-blue-500 border-blue-500/20'
  };
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${colors[level] || colors.Low}`}>
      {level}
    </span>
  );
};

export const ResumeAnalysisDashboard: React.FC = () => {
  const [searchParams] = useSearchParams();
  const resumeId = searchParams.get('id');

  const [data, setData] = useState<DashboardData>(mockFallbackData);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!resumeId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        // Fetch details (for strengths/skills)
        const details = await apiFetch<any>(`/resumes/${resumeId}`);
        // Fetch insights (for weaknesses, ATS tips)
        const insights = await apiFetch<any>(`/resumes/${resumeId}/insights`);

        // Calculate a dynamic score based on skills matched (simple logic for now)
        const skillsFound = details.skills?.length || 0;
        const missingFound = insights.missingSkills?.length || 0;
        const total = skillsFound + missingFound;
        const score = total > 0 ? Math.round((skillsFound / total) * 100) : 65;
        const potentialScore = Math.min(score + 25, 98);

        setData(prev => ({
          ...prev,
          score: score,
          potentialScore: potentialScore,
          strengths: details.skills || prev.strengths,
          weaknesses: insights.missingSkills || prev.weaknesses,
          missingTechSkills: insights.missingSkills || prev.missingTechSkills,
          missingSoftSkills: insights.missingKeywords || prev.missingSoftSkills,
          atsTips: insights.improvementSuggestions ? [insights.improvementSuggestions, ...prev.atsTips.slice(1)] : prev.atsTips,
        }));
      } catch (err: any) {
        console.error('Failed to fetch resume data:', err);
        setError(err.message || 'Failed to load analysis');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [resumeId]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center flex-col gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse">Analyzing your profile...</p>
      </div>
    );
  }

  if (error && !resumeId) {
    return (
      <div className="flex h-64 items-center justify-center flex-col gap-4 text-center">
        <AlertCircle className="h-10 w-10 text-destructive" />
        <p className="text-muted-foreground">No resume selected. Please upload a resume first.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <BarChart3 className="text-primary" /> Resume Analysis Report
          </h1>
          <p className="text-muted-foreground mt-1">Detailed breakdown and actionable insights to land your dream job.</p>
        </div>
      </div>

      {/* Top Section: Score & ATS Tips */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Score Card */}
        <div className="col-span-1 bg-card border border-border/50 rounded-2xl p-6 shadow-sm relative overflow-hidden group hover:border-primary/50 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Target size={120} className="text-primary" />
          </div>
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
            <TrendingUp className="text-primary" /> Match Score
          </h3>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">Current Match</span>
                <span className="font-semibold text-destructive">{data.score}%</span>
              </div>
              <div className="h-3 w-full bg-secondary rounded-full overflow-hidden">
                <div className="h-full bg-destructive rounded-full transition-all duration-1000 ease-out" style={{ width: `${data.score}%` }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">Potential Score</span>
                <span className="font-semibold text-emerald-500">{data.potentialScore}%</span>
              </div>
              <div className="h-3 w-full bg-secondary rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000 ease-out delay-500" style={{ width: `${data.potentialScore}%` }}></div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-border/50">
              <p className="text-sm text-muted-foreground">
                Implementing the recommendations below could boost your score by <strong className="text-foreground">+{data.potentialScore - data.score}%</strong>.
              </p>
            </div>
          </div>
        </div>

        {/* ATS Tips Card */}
        <div className="col-span-1 md:col-span-2 bg-gradient-to-br from-primary/5 to-transparent border border-primary/20 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
            <Zap className="text-amber-500" /> ATS Optimization Tips
          </h3>
          <ul className="space-y-3">
            {data.atsTips.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-3 bg-background/50 p-3 rounded-lg border border-border/50">
                <CheckCircle2 className="text-emerald-500 h-5 w-5 shrink-0 mt-0.5" />
                <span className="text-sm text-foreground/90">{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-6">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-4 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 /> Key Strengths
          </h3>
          <ul className="space-y-2">
            {data.strengths.length > 0 ? data.strengths.map((str, idx) => (
              <li key={idx} className="flex items-center gap-2 text-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                {str}
              </li>
            )) : <li className="text-sm text-muted-foreground">No specific strengths identified.</li>}
          </ul>
        </div>
        
        <div className="bg-destructive/5 border border-destructive/20 rounded-2xl p-6">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-4 text-destructive">
            <AlertCircle /> Areas for Improvement
          </h3>
          <ul className="space-y-2">
            {data.weaknesses.length > 0 ? data.weaknesses.map((weak, idx) => (
              <li key={idx} className="flex items-center gap-2 text-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-destructive"></div>
                {weak}
              </li>
            )) : <li className="text-sm text-muted-foreground">No specific areas for improvement identified.</li>}
          </ul>
        </div>
      </div>

      {/* Skills & Certifications */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
            <BookOpen className="text-primary" /> Missing Tech Skills
          </h3>
          <div className="flex flex-wrap gap-2">
            {data.missingTechSkills.length > 0 ? data.missingTechSkills.map((skill, idx) => (
              <span key={idx} className="px-3 py-1.5 bg-secondary text-secondary-foreground rounded-lg text-sm font-medium border border-border">
                {skill}
              </span>
            )) : <span className="text-sm text-muted-foreground">None</span>}
          </div>
        </div>
        
        <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
            <BookOpen className="text-primary" /> Missing Soft Skills
          </h3>
          <div className="flex flex-wrap gap-2">
            {data.missingSoftSkills.length > 0 ? data.missingSoftSkills.map((skill, idx) => (
              <span key={idx} className="px-3 py-1.5 bg-secondary text-secondary-foreground rounded-lg text-sm font-medium border border-border">
                {skill}
              </span>
            )) : <span className="text-sm text-muted-foreground">None</span>}
          </div>
        </div>

        <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
            <Award className="text-amber-500" /> Suggested Certs
          </h3>
          <ul className="space-y-3">
            {data.missingCerts.map((cert, idx) => (
              <li key={idx} className="flex items-center gap-3 text-sm">
                <Award className="text-muted-foreground h-4 w-4 shrink-0" />
                <span>{cert}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Projects & Roadmap */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recommended Projects */}
        <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
            <Briefcase className="text-primary" /> Recommended Projects
          </h3>
          <div className="space-y-4">
            {data.projects.map((project, idx) => (
              <div key={idx} className="group p-4 rounded-xl border border-border/50 hover:border-primary/30 hover:bg-primary/5 transition-all">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">{project.title}</h4>
                  <PriorityBadge level={project.priority} />
                </div>
                <p className="text-sm text-muted-foreground">{project.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 90-Day Roadmap */}
        <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-6">
            <Target className="text-primary" /> 90-Day Learning Roadmap
          </h3>
          <div className="relative pl-6 border-l-2 border-primary/20 space-y-8">
            {data.roadmap.map((step, idx) => (
              <div key={idx} className="relative">
                <div className="absolute -left-[35px] bg-background border-2 border-primary text-primary w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold">
                  {step.day}
                </div>
                <div className="bg-secondary/30 p-4 rounded-xl border border-border/50">
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-semibold text-foreground">Day {step.day}: {step.title}</h4>
                    <PriorityBadge level={step.priority} />
                  </div>
                  <p className="text-sm text-muted-foreground">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
