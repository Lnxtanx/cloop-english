import React from "react";
import { Link } from "react-router-dom";
import { Globe, ArrowLeft } from "lucide-react";

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center text-slate-100">
      <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center mb-6">
        <Globe className="w-6 h-6" />
      </div>
      <h1 className="text-6xl font-extrabold font-heading text-white mb-2">404</h1>
      <h2 className="text-xl font-bold text-slate-200 mb-3 font-heading">Page Not Found</h2>
      <p className="text-sm text-slate-400 max-w-sm mb-6">
        The English practice scenario or page you're looking for doesn't exist or has moved.
      </p>
      <Link
        to="/dashboard"
        className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition flex items-center gap-2"
      >
        <ArrowLeft className="w-4 h-4" /> Return to Dashboard
      </Link>
    </div>
  );
};
