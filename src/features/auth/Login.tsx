import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Mail } from "lucide-react";
import { loginUser } from "@/lib/api/auth";
import { toast } from "sonner";

export const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter Guest ID, email, or phone number");
      return;
    }

    setLoading(true);
    try {
      await loginUser(email);
      toast.success("Welcome back to Cloop English!");
      navigate("/dashboard");
    } catch (err: any) {
      toast.error(err.message || "Failed to log in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F2F8] flex flex-col justify-center py-12 px-6 lg:px-8 text-gray-900 font-['Inter',system-ui,sans-serif]">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center text-white font-bold text-xl shadow-sm shrink-0">
            C.
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[#1a0a3c] font-bold text-2xl tracking-tight">Cloop</span>
            <span className="text-xs font-bold text-purple-600 bg-purple-100 px-2 py-0.5 rounded-md uppercase">
              English
            </span>
          </div>
        </Link>
        <h2 className="mt-6 text-2xl font-extrabold text-[#1a0a3c]">
          Log in to your account
        </h2>
        <p className="mt-1 text-xs text-gray-500">
          Continue your English fluency journey
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-lg sm:rounded-3xl border border-gray-100">
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Guest ID / Email / Phone</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter Guest ID, email, or phone number"
                  required
                  className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-black focus:bg-white transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-black hover:bg-zinc-800 text-white font-semibold rounded-xl text-sm shadow-md transition flex items-center justify-center gap-2 mt-2"
            >
              {loading ? "Logging in..." : "Log In"} <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-gray-500">
            Don't have an account yet?{" "}
            <Link to="/signup" className="text-purple-700 font-semibold hover:underline">
              Create one now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
