import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import ClassSchedule from "./pages/ClassSchedule";
import Budget from "./pages/Budget";
import StudyPlanner from "./pages/StudyPlanner";
import QuizGenerator from "./pages/QuizGenerator";
import StudyTimer from "./pages/StudyTimer";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/schedule" element={<ClassSchedule />} />
            <Route path="/budget" element={<Budget />} />
            <Route path="/study" element={<StudyPlanner />} />
            <Route path="/quiz" element={<QuizGenerator />} />
            <Route path="/timer" element={<StudyTimer />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
