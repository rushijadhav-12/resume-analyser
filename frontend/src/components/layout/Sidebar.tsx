import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/use-auth';
import { 
  LayoutDashboard, 
  FileText, 
  TrendingUp, 
  PlusCircle, 
  Search,
  Settings,
  BarChart3
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { user } = useAuth();

  const recruiterLinks = [
    { to: '/recruiter', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/recruiter/jobs/create', label: 'Post a Job', icon: PlusCircle },
    { to: '/recruiter/analytics', label: 'Analytics', icon: TrendingUp },
  ];

  const candidateLinks = [
    { to: '/candidate', label: 'My Dashboard', icon: LayoutDashboard },
    { to: '/candidate/resume/upload', label: 'Upload Resume', icon: FileText },
    { to: '/candidate/resume/analysis', label: 'Resume Analysis', icon: BarChart3 },
    { to: '/candidate/jobs', label: 'Browse Jobs', icon: Search },
  ];

  const links = user?.role === 'RECRUITER' ? recruiterLinks : candidateLinks;

  return (
    <aside className="w-64 border-r border-border bg-background hidden md:block">
      <div className="flex h-full flex-col justify-between py-6">
        <div className="px-4 space-y-6">
          {/* Section title */}
          <div className="px-3">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Navigation
            </p>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-primary/10 text-primary border border-primary/20 shadow-[0_0_15px_rgba(74,144,226,0.1)]'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{link.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Footer Area / Settings */}
        <div className="px-4">
          <div className="pt-4 border-t border-border">
            <NavLink
              to="/settings"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`
              }
            >
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </NavLink>
          </div>
        </div>
      </div>
    </aside>
  );
};
