import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';

export const AppShell: React.FC = () => {
  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-background">
      <Navbar />
      <div className="flex h-full w-full overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-secondary/10">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
