import React from "react";
import { Link } from "react-router-dom";
import { Globe, ArrowLeft } from "lucide-react";

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#0e1612] flex flex-col items-center justify-center p-6 text-center text-slate-100 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
      <div className="w-12 h-12 rounded-2xl bg-[#16271e] border border-[#233d2f] text-[#34d399] flex items-center justify-center mb-6 shadow-sm">
        <Globe className="w-6 h-6" />
      </div>
      <h1 className="text-6xl font-black text-white mb-2">404</h1>
      <h2 className="text-xl font-bold text-slate-200 mb-3">Page Not Found</h2>
      <p className="text-sm text-[#8ea096] max-w-sm mb-6 leading-relaxed">
        The English practice scenario or page you're looking for doesn't exist or has moved.
      </p>
      <Link
        to="/dashboard"
        className="px-6 py-3 bg-[#34d399] hover:bg-[#2ecc8f] text-[#063321] text-xs font-extrabold rounded-full shadow-sm transition flex items-center gap-2 active:scale-95"
      >
        <ArrowLeft className="w-4 h-4" /> Return to Home
      </Link>
    </div>
  );
};
