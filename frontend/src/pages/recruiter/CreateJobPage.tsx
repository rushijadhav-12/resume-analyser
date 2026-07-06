import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, Trash2, Plus, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import { apiFetch } from '../../lib/api-client';

interface RequiredSkillInput {
  name: string;
  weight: number;
}

export const CreateJobPage: React.FC = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [minExperienceYears, setMinExperienceYears] = useState(0);
  
  // Dynamic skills list
  const [skills, setSkills] = useState<RequiredSkillInput[]>([
    { name: 'Java', weight: 2.0 },
    { name: 'Spring Boot', weight: 2.0 }
  ]);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillWeight, setNewSkillWeight] = useState(1.0);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    
    // Check if skill already exists
    if (skills.some(s => s.name.toLowerCase() === newSkillName.trim().toLowerCase())) {
      setNewSkillName('');
      return;
    }

    setSkills([...skills, { name: newSkillName.trim(), weight: newSkillWeight }]);
    setNewSkillName('');
    setNewSkillWeight(1.0);
  };

  const handleRemoveSkill = (index: number) => {
    setSkills(skills.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError('Job Title and Job Description are required.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccess(false);

    try {
      await apiFetch('/jobs', {
        method: 'POST',
        body: {
          title: title.trim(),
          description: description.trim(),
          location: location.trim() || 'Remote',
          minExperienceYears: Number(minExperienceYears),
          requiredSkills: skills
        }
      });

      setSuccess(true);
      setTimeout(() => {
        navigate('/recruiter');
      }, 2000);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to post job. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground animate-fade-in">
          Post a New Job
        </h1>
        <p className="text-sm text-muted-foreground">
          Define job requirements and skill weights for candidate matching.
        </p>
      </div>

      <div className="max-w-2xl p-8 rounded-xl glass-card border border-border animate-fade-in" style={{ animationDelay: '100ms' }}>
        <h3 className="text-lg font-heading font-semibold text-foreground mb-6 flex items-center gap-2">
          <PlusCircle className="h-5 w-5 text-primary" />
          <span>Job Details</span>
        </h3>

        {success && (
          <div className="mb-4 p-4 rounded-lg bg-secondary/30 border border-border text-primary text-sm flex items-center gap-2">
            <CheckCircle className="h-5 w-5 shrink-0" />
            <span>Job posted successfully! Redirecting to dashboard...</span>
          </div>
        )}

        {error && (
          <div className="mb-4 p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center gap-2">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Job Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Senior Java Backend Developer"
              className="w-full px-4 py-3 rounded-lg border border-border bg-[#FFFFFF] text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Job Description
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detail responsibilities, context, environment and goals..."
              className="w-full px-4 py-3 rounded-lg border border-border bg-[#FFFFFF] text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200"
            ></textarea>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Remote / New York"
                className="w-full px-4 py-3 rounded-lg border border-border bg-[#FFFFFF] text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200"
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Min Experience (Years)
              </label>
              <input
                type="number"
                min="0"
                value={minExperienceYears}
                onChange={(e) => setMinExperienceYears(Number(e.target.value))}
                placeholder="e.g. 3"
                className="w-full px-4 py-3 rounded-lg border border-border bg-[#FFFFFF] text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200"
              />
            </div>
          </div>

          {/* Required Skills Section */}
          <div className="pt-4 border-t border-border space-y-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Required Technical Skills & Weights
              </label>
              <p className="text-xs text-muted-foreground mt-0.5">
                Assign weights (importance multipliers) to each skill. These are evaluated by the deterministic matching algorithm.
              </p>
            </div>

            {/* Skills Pills List */}
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, index) => (
                <div 
                  key={index}
                  className="flex items-center gap-1.5 pl-3 pr-2 py-1.5 rounded-full bg-[#F0F0F0] text-foreground border border-border text-xs font-medium"
                >
                  <span>{skill.name}</span>
                  <span className="px-1.5 py-0.5 rounded bg-secondary text-primary font-bold font-mono text-[10px]">
                    w:{skill.weight.toFixed(1)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(index)}
                    className="p-0.5 rounded-full hover:bg-secondary hover:text-destructive transition-colors text-muted-foreground"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {skills.length === 0 && (
                <span className="text-xs text-muted-foreground italic">No required skills defined yet. Candidates will be ranked based on experience only.</span>
              )}
            </div>

            {/* Add Skill Form */}
            <div className="flex items-end gap-3 p-4 rounded-lg bg-secondary/15 border border-border">
              <div className="flex-1 space-y-1">
                <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
                  Skill Name
                </label>
                <input
                  type="text"
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  placeholder="e.g. React"
                  className="w-full px-3 py-2 rounded border border-border bg-[#FFFFFF] text-foreground placeholder:text-muted-foreground/60 text-xs focus:outline-none focus:border-primary"
                />
              </div>

              <div className="w-24 space-y-1">
                <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
                  Weight (1-5)
                </label>
                <select
                  value={newSkillWeight}
                  onChange={(e) => setNewSkillWeight(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded border border-border bg-[#FFFFFF] text-foreground text-xs focus:outline-none focus:border-primary"
                >
                  <option value="1">1 (Nice to have)</option>
                  <option value="2">2 (Important)</option>
                  <option value="3">3 (Highly desired)</option>
                  <option value="4">4 (Required)</option>
                  <option value="5">5 (Critical)</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleAddSkill}
                className="py-2 px-3.5 rounded bg-secondary text-primary border border-border hover:bg-secondary/80 transition-colors text-xs font-semibold flex items-center gap-1 shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => navigate('/recruiter')}
              className="px-5 py-2.5 rounded-lg border border-border hover:bg-muted text-foreground font-semibold text-xs transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || success}
              className="px-6 py-2.5 rounded-lg bg-primary hover:bg-[#4A90E2]/90 text-white font-semibold text-xs shadow-md transition-all duration-200 flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  <span>Creating Posting...</span>
                </>
              ) : (
                <span>Create Posting</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
