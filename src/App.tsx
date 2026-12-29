import React, { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { Toaster } from "sonner";

import { Index } from "./features/landing/Index";
import { Signup } from "./features/auth/Signup";
import { Dashboard } from "./features/dashboard/Dashboard";
import { FluencyModules } from "./features/modules/FluencyModules";
import { SubjectChapters } from "./features/chapters/SubjectChapters";
import { EnglishTutorChat } from "./features/tutor-chat/EnglishTutorChat";
import { FluencyDashboard } from "./features/dashboard/FluencyDashboard";
import { Profile } from "./features/profile/Profile";
import { Billing } from "./features/billing/Billing";
import { Notifications } from "./features/notifications/Notifications";
import { NotFound } from "./features/common/NotFound";
import { VoiceTracksView } from "./features/assessment/VoiceTracksView";
import { TrackChapters } from "./features/practice/TrackChapters";
import { VoiceSessionView } from "./features/practice/VoiceSession";
import { PostSession } from "./features/practice/PostSession";
import { AssessmentResult } from "./features/assessment/AssessmentResult";
import { getCurrentUser } from "./lib/api/auth";

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const user = getCurrentUser();
  if (!user) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
};

const queryClient = new QueryClient();

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <Toaster position="top-right" theme="light" richColors />
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Index />} />
          {/* /login redirects to landing page / where login card lives */}
          <Route path="/login" element={<Navigate to="/" replace />} />
          <Route path="/signup" element={<Signup />} />

          {/* Protected Dashboard & All Learning Routes */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/modules" element={<ProtectedRoute><FluencyModules /></ProtectedRoute>} />
          <Route path="/subjects/:subjectId" element={<ProtectedRoute><SubjectChapters /></ProtectedRoute>} />
          <Route path="/chapters" element={<ProtectedRoute><SubjectChapters /></ProtectedRoute>} />
          <Route path="/tutor-chat" element={<ProtectedRoute><EnglishTutorChat /></ProtectedRoute>} />
          <Route path="/fluency-dashboard" element={<ProtectedRoute><FluencyDashboard /></ProtectedRoute>} />
          <Route path="/mistakes" element={<ProtectedRoute><FluencyDashboard /></ProtectedRoute>} />
          <Route path="/statistics" element={<Navigate to="/fluency-dashboard" replace />} />
          <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
          <Route path="/billing" element={<ProtectedRoute><Billing /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

          {/* Voice Practice & Speaking Assessment Routes */}
          <Route path="/assessment" element={<ProtectedRoute><VoiceTracksView /></ProtectedRoute>} />
          <Route path="/assessment/:trackKey" element={<ProtectedRoute><TrackChapters /></ProtectedRoute>} />
          <Route path="/assessment/:trackKey/:chapterKey" element={<ProtectedRoute><VoiceSessionView /></ProtectedRoute>} />
          <Route path="/assessment/:trackKey/:chapterKey/result/:sessionId" element={<ProtectedRoute><PostSession /></ProtectedRoute>} />
          <Route path="/assessment/:sessionId/result" element={<ProtectedRoute><AssessmentResult /></ProtectedRoute>} />

          {/* Practice alias routes */}
          <Route path="/practice/:trackKey" element={<ProtectedRoute><TrackChapters /></ProtectedRoute>} />
          <Route path="/practice/:trackKey/:chapterKey" element={<ProtectedRoute><VoiceSessionView /></ProtectedRoute>} />
          <Route path="/practice/:trackKey/:chapterKey/result/:sessionId" element={<ProtectedRoute><PostSession /></ProtectedRoute>} />

          {/* Catch-all 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
