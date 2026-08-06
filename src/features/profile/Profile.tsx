import React, { useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { getCurrentUser } from "@/lib/api/auth";
import { Save } from "lucide-react";
import { toast } from "sonner";

export const Profile: React.FC = () => {
  const user = getCurrentUser();
  const [name, setName] = useState(user?.name || "English Learner");
  const [email] = useState(user?.email || "learner@cloopapp.com");
  const [targetGoal, setTargetGoal] = useState(user?.targetGoal || "Business & Professional English");
  const [fluencyLevel, setFluencyLevel] = useState("B2 Upper Intermediate");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedUser = { ...user, name, targetGoal, fluencyLevel };
    localStorage.setItem("cloop_user", JSON.stringify(updatedUser));
    toast.success("Profile preferences saved!");
  };

  return (
    <DashboardLayout
      title="Profile & Fluency Goals"
      subtitle="Manage your personal preferences, target fluency level, and learning settings"
    >
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6">
        <div className="flex items-center gap-4 border-b border-gray-100 pb-6">
          <div className="w-16 h-16 rounded-2xl bg-purple-100 border border-purple-200 text-purple-700 flex items-center justify-center text-2xl font-bold">
            {name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#1a0a3c]">{name}</h3>
            <p className="text-xs text-gray-500">{email}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-black focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Primary Target Goal</label>
            <select
              value={targetGoal}
              onChange={(e) => setTargetGoal(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-black focus:bg-white"
            >
              <option value="Business & Professional English">Business & Professional English</option>
              <option value="Everyday Social Conversations">Everyday Social Conversations</option>
              <option value="Job Interview Preparation">Job Interview Preparation</option>
              <option value="IELTS / TOEFL Speaking Prep">IELTS / TOEFL Speaking Prep</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Current English Level Target</label>
            <select
              value={fluencyLevel}
              onChange={(e) => setFluencyLevel(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-black focus:bg-white"
            >
              <option value="A2 Elementary">A2 Elementary</option>
              <option value="B1 Intermediate">B1 Intermediate</option>
              <option value="B2 Upper Intermediate">B2 Upper Intermediate</option>
              <option value="C1 Advanced Fluency">C1 Advanced Fluency</option>
            </select>
          </div>

          <button
            type="submit"
            className="px-6 py-3 bg-black hover:bg-zinc-800 text-white font-bold rounded-xl text-xs shadow-md transition flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> Save Profile Preferences
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
};
