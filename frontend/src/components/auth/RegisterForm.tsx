import React, { useState } from 'react';
import { useAuth } from '../../hooks/use-auth';
import { Link, useNavigate } from 'react-router-dom';
import type { UserRole } from '../../types/auth';
import { Lock, Mail, User as UserIcon, AlertCircle, RefreshCw, Briefcase, GraduationCap } from 'lucide-react';

export const RegisterForm: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('CANDIDATE');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await register(email, password, fullName, role);
      navigate('/');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Registration failed. Try a different email.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 rounded-2xl glass-card relative overflow-hidden">
      {/* Decorative gradient light */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl"></div>

      <div className="mb-8 text-center">
        <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
          Create Account
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Join the Intelligent Candidate Discovery Platform
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-start gap-3">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Role Selection Tabs */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground tracking-wide uppercase">
            I am a:
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole('CANDIDATE')}
              className={`flex items-center justify-center gap-2 py-3 rounded-lg border text-sm font-semibold transition-all duration-200 ${
                role === 'CANDIDATE'
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-[#F0F0F0] text-muted-foreground hover:bg-[#D9EAF7]/50 hover:text-foreground'
              }`}
            >
              <GraduationCap className="h-4 w-4" />
              <span>Candidate</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('RECRUITER')}
              className={`flex items-center justify-center gap-2 py-3 rounded-lg border text-sm font-semibold transition-all duration-200 ${
                role === 'RECRUITER'
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-[#F0F0F0] text-muted-foreground hover:bg-[#D9EAF7]/50 hover:text-foreground'
              }`}
            >
              <Briefcase className="h-4 w-4" />
              <span>Recruiter</span>
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground tracking-wide uppercase">
            Full Name
          </label>
          <div className="relative">
            <UserIcon className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              placeholder="Jane Doe"
              className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-[#FFFFFF] text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground tracking-wide uppercase">
            Email Address
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="jane@example.com"
              className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-[#FFFFFF] text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground tracking-wide uppercase">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-[#FFFFFF] text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 px-4 mt-2 rounded-lg bg-primary hover:bg-[#4A90E2]/90 text-white font-semibold text-sm shadow-lg shadow-primary/20 hover:shadow-primary/35 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              <span>Creating Account...</span>
            </>
          ) : (
            <span>Create Account</span>
          )}
        </button>
      </form>

      <div className="mt-6 text-center text-sm">
        <span className="text-muted-foreground">Already have an account? </span>
        <Link to="/login" className="text-primary hover:underline font-medium">
          Sign in
        </Link>
      </div>
    </div>
  );
};
