import React from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { BookMarked, Search } from "lucide-react";

export const VocabularyVault: React.FC = () => {
  const vocabularyList = [
    {
      word: "Leverage",
      partOfSpeech: "verb",
      definition: "Use something to maximum advantage.",
      example: "We can leverage our AI engine to scale personalized practice.",
      category: "Business",
    },
    {
      word: "Concur",
      partOfSpeech: "verb",
      definition: "Be of the same opinion; agree.",
      example: "I concur with your proposed strategy for the product launch.",
      category: "Formal / Academic",
    },
    {
      word: "Touch base",
      partOfSpeech: "idiom",
      definition: "Briefly make contact or check in with someone.",
      example: "Let's touch base next Monday to review project progress.",
      category: "Professional Idiom",
    },
    {
      word: "Bottleneck",
      partOfSpeech: "noun",
      definition: "A situation that causes a delay in a process or system.",
      example: "Identifying the technical bottleneck improved processing speed.",
      category: "Business",
    },
  ];

  return (
    <DashboardLayout
      title="Vocabulary Vault"
      subtitle="Your personal collection of mastered words, idioms, and advanced phrasing"
    >
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search saved vocabulary..."
              className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-black"
            />
          </div>

          <div className="text-xs text-gray-500 font-medium">
            Total Saved Words: <span className="font-bold text-purple-700">86</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {vocabularyList.map((item) => (
            <div key={item.word} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h3 className="text-lg font-bold text-[#1a0a3c]">{item.word}</h3>
                  <span className="text-[10px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200 italic">
                    {item.partOfSpeech}
                  </span>
                </div>
                <span className="text-[10px] font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full border border-gray-200">
                  {item.category}
                </span>
              </div>

              <p className="text-xs text-gray-700 font-medium">{item.definition}</p>

              <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-600 italic leading-relaxed">
                "{item.example}"
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};
