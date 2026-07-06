import React from 'react';
import { useAuth } from '../../hooks/use-auth';
import { LogOut, User as UserIcon } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-6">
        {/* Brand / Title */}
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white font-bold text-lg">
            I
          </div>
          <span className="font-heading text-lg font-bold tracking-tight text-primary">
            ICDP
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-4">
          {/* User Profile Summary */}
          {user && (
            <div className="flex items-center gap-3 pl-3 border-l border-border">
              <div className="flex flex-col text-right hidden sm:flex">
                <span className="text-sm font-semibold text-foreground">{user.fullName}</span>
                <span className="text-xs text-muted-foreground capitalize">{user.role.toLowerCase()}</span>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-secondary-foreground border border-border">
                <UserIcon className="h-4 w-4" />
              </div>
              <button
                onClick={logout}
                className="flex h-9 w-9 items-center justify-center rounded-md border border-destructive/20 bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground transition-all duration-200"
                title="Log Out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
