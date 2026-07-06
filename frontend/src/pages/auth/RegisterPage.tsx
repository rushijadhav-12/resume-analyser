import React from 'react';
import { RegisterForm } from '../../components/auth/RegisterForm';

export const RegisterPage: React.FC = () => {
  return (
    <div className="relative flex min-h-screen w-screen items-center justify-center bg-background px-4 overflow-hidden">
      {/* Dynamic Background Grids and Blurs */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(74,144,226,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(74,144,226,0.08)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-70"></div>
      
      {/* Background glowing blobs */}
      <div className="absolute top-1/4 right-1/4 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#A9C9EA]/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 left-1/4 translate-x-1/2 translate-y-1/2 w-[500px] h-[500px] bg-secondary/30 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="z-10 flex flex-col items-center gap-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#4A90E2] to-[#A9C9EA] text-white font-extrabold text-2xl shadow-lg shadow-[#4A90E2]/25">
            I
          </div>
          <div>
            <h1 className="font-heading text-3xl font-extrabold tracking-tight text-foreground">
              Intelligent Candidate Discovery
            </h1>
            <p className="text-xs font-semibold text-primary uppercase tracking-widest text-glow-primary">
              Next-Gen Recruitment Engine
            </p>
          </div>
        </div>

        <RegisterForm />
      </div>
    </div>
  );
};
