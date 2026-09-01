import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { BookMarked, Search, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { fetchWithAuth } from "@/lib/api/interceptors";

interface CorrectionItem {
  id: number;
  original: string;
  corrected: string;
  errorType: string;
  explanation: string;
  score: number;
  topicTitle: string;
  practicedAt: string;
}

interface TopicVocabItem {
  id: number;
  word: string;
  source: string;
  topicTitle: string;
}

interface VocabularyData {
  corrections: CorrectionItem[];
  topicVocabulary: TopicVocabItem[];
  totalCorrections: number;
  totalVocabulary: number;
}

export const VocabularyVault: React.FC = () => {
  const [data, setData] = useState<VocabularyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setLoading(true);
    fetchWithAuth("/english/vocabulary")
      .then(async (res) => {
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Vocabulary Vault" subtitle="Your personal collection from practice sessions">
        <div className="flex flex-col items-center justify-center py-20 space-y-3 text-gray-400">
          <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
          <p className="text-xs font-semibold">Loading vocabulary...</p>
        </div>
      </DashboardLayout>
    );
  }

  const corrections = data?.corrections || [];
  const topicVocab = data?.topicVocabulary || [];
  const totalItems = corrections.length + topicVocab.length;

  // Filter by search
  const filteredCorrections = search
    ? corrections.filter(c =>
        c.original.toLowerCase().includes(search.toLowerCase()) ||
        c.corrected.toLowerCase().includes(search.toLowerCase()) ||
        c.topicTitle.toLowerCase().includes(search.toLowerCase())
      )
    : corrections;

  const filteredTopicVocab = search
    ? topicVocab.filter(v =>
        v.word.toLowerCase().includes(search.toLowerCase()) ||
        v.topicTitle.toLowerCase().includes(search.toLowerCase())
      )
    : topicVocab;

  return (
    <DashboardLayout
      title="Vocabulary Vault"
      subtitle="Words and corrections from your actual practice sessions"
    >
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search vocabulary..."
              className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-black"
            />
          </div>

          <div className="text-xs text-gray-500 font-medium">
            Total Items: <span className="font-bold text-purple-700">{totalItems}</span>
          </div>
        </div>

        {totalItems === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4 text-gray-500">
            <BookMarked className="w-10 h-10 text-gray-300" />
            <p className="text-sm font-semibold text-gray-700">No vocabulary yet</p>
            <p className="text-xs text-gray-400 max-w-sm text-center">
              Complete English conversation scenarios and your corrections and vocabulary will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Corrections from practice */}
            {filteredCorrections.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-[#1a0a3c] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-500" />
                  Corrections from Practice ({filteredCorrections.length})
                </h3>
                <div className="space-y-3">
                  {filteredCorrections.map((item) => (
                    <div key={item.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-semibold text-red-600 line-through">{item.original.substring(0, 80)}{item.original.length > 80 ? '...' : ''}</span>
                          </div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-semibold text-green-700">{item.corrected.substring(0, 80)}{item.corrected.length > 80 ? '...' : ''}</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            item.score >= 80 ? 'bg-green-100 text-green-700' : item.score >= 50 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {item.score}%
                          </span>
                          <span className="text-[10px] font-medium text-gray-400 bg-gray-50 px-2 py-0.5 rounded border border-gray-200">
                            {item.errorType}
                          </span>
                        </div>
                      </div>

                      {item.explanation && (
                        <p className="text-xs text-gray-600 bg-gray-50 p-2.5 rounded-lg border border-gray-200">
                          💡 {item.explanation}
                        </p>
                      )}

                      <div className="text-[10px] text-gray-400 font-medium">
                        From: {item.topicTitle}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Topic Vocabulary */}
            {filteredTopicVocab.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-[#1a0a3c] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  Common Vocabulary Errors for Practice ({filteredTopicVocab.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {filteredTopicVocab.map((item) => (
                    <div
                      key={item.id}
                      className="px-3 py-2 bg-white rounded-xl border border-gray-200 shadow-xs text-xs font-medium text-gray-800 hover:border-purple-300 transition"
                      title={`From: ${item.topicTitle}`}
                    >
                      {item.word}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
