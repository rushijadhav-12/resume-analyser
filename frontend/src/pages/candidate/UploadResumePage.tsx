import React, { useState } from 'react';
import { UploadCloud, FileText, CheckCircle, RefreshCw, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../../lib/api-client';

export const UploadResumePage: React.FC = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setSuccess(false);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    setSuccess(false);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const data = await apiFetch<any>('/resumes/upload', {
        method: 'POST',
        body: formData,
      });
      setSuccess(true);
      setFile(null);
      // Redirect to the new analysis dashboard after a short delay to show success
      setTimeout(() => {
        navigate(`/candidate/resume/analysis?id=${data.resumeId}`);
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to upload and parse resume');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
          Upload Your Resume
        </h1>
        <p className="text-sm text-muted-foreground">
          Upload your resume in PDF/DOCX format. Apache Tika will extract content and the AI adapter will analyze matching skills.
        </p>
      </div>

      {error && (
        <div className="max-w-xl p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center gap-2">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="max-w-xl p-8 rounded-xl glass-card text-center space-y-6">
        <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-border/80 rounded-xl bg-secondary/10 hover:bg-secondary/25 transition-all duration-200 relative">
          <input
            type="file"
            accept=".pdf,.docx"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <UploadCloud className="h-12 w-12 text-primary/70 mb-4 animate-pulse-slow" />
          <h4 className="text-md font-heading font-semibold text-foreground">
            Drag & Drop or Click to browse
          </h4>
          <p className="text-xs text-muted-foreground mt-1">
            Supports PDF and DOCX files up to 10MB
          </p>
        </div>

        {file && (
          <div className="p-4 rounded-lg bg-secondary/10 border border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="h-8 w-8 text-primary" />
              <div className="text-left">
                <p className="text-sm font-semibold text-foreground truncate max-w-[200px] sm:max-w-xs">
                  {file.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            </div>

            <button
              onClick={handleUpload}
              disabled={isUploading}
              className="py-2 px-4 rounded-lg bg-primary hover:bg-[#4A90E2]/90 text-primary-foreground font-semibold text-xs shadow-md transition-all duration-200 flex items-center gap-2 disabled:opacity-75"
            >
              {isUploading ? (
                <>
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  <span>Parsing...</span>
                </>
              ) : (
                <span>Parse Resume</span>
              )}
            </button>
          </div>
        )}

        {success && (
          <div className="p-4 rounded-lg bg-secondary/30 border border-border text-secondary-foreground text-sm flex items-center justify-center gap-2">
            <CheckCircle className="h-5 w-5 text-primary" />
            <span>Resume parsed successfully! Check your dashboard for insights.</span>
          </div>
        )}
      </div>
    </div>
  );
};
