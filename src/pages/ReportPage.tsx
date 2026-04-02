import { useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Award, TrendingUp, Brain, MessageSquare, Zap, 
  BarChart3, CheckCircle2, XCircle, Lightbulb, ArrowLeft
} from 'lucide-react';
import { geminiService } from '../services/geminiService';

export default function ReportPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [report, setReport] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      if (!location.state?.history) {
        navigate('/dashboard');
        return;
      }
      try {
        const data = await geminiService.getReport(location.state.history);
        setReport(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchReport();
  }, [location, navigate]);

  if (isLoading) return (
    <div className="flex h-[calc(100vh-64px)] items-center justify-center">
      <div className="text-center">
        <Zap className="mx-auto h-12 w-12 animate-pulse text-blue-600" />
        <p className="mt-4 text-lg font-medium text-slate-600">Analyzing your performance...</p>
      </div>
    </div>
  );

  const totalScore = Math.round(
    Object.values(report.scores as Record<string, number>).reduce((a, b) => a + b, 0) / 4
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <button 
        onClick={() => navigate('/dashboard')}
        className="mb-8 flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-blue-600"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Dashboard
      </button>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Score Overview */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1 space-y-8"
        >
          <div className="rounded-[40px] bg-blue-600 p-10 text-center text-white shadow-2xl shadow-blue-200">
            <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-full border-8 border-white/20 bg-white/10 text-4xl font-black">
              {totalScore}
            </div>
            <h2 className="mt-6 text-2xl font-bold">Overall Score</h2>
            <div className="mt-4 inline-flex rounded-full bg-white/20 px-4 py-1 text-sm font-bold backdrop-blur-md">
              {report.hiringDecision}
            </div>
          </div>

          <div className="rounded-[32px] bg-white p-8 shadow-sm ring-1 ring-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Skill Breakdown</h3>
            <div className="space-y-6">
              {[
                { label: 'Technical', value: report.scores.technical, icon: Brain, color: 'text-blue-600', bg: 'bg-blue-50' },
                { label: 'Communication', value: report.scores.communication, icon: MessageSquare, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                { label: 'Confidence', value: report.scores.confidence, icon: Zap, color: 'text-amber-600', bg: 'bg-amber-50' },
                { label: 'Problem Solving', value: report.scores.problemSolving, icon: BarChart3, color: 'text-indigo-600', bg: 'bg-indigo-50' },
              ].map((skill, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                      <div className={`p-1.5 rounded-lg ${skill.bg} ${skill.color}`}>
                        <skill.icon className="h-4 w-4" />
                      </div>
                      {skill.label}
                    </div>
                    <span className="text-sm font-black text-slate-900">{skill.value}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${skill.value}%` }}
                      transition={{ duration: 1, delay: 0.5 + i * 0.1 }}
                      className={`h-full rounded-full ${skill.color.replace('text-', 'bg-')}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Detailed Analysis */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 space-y-8"
        >
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-[32px] bg-emerald-50/50 p-8 ring-1 ring-emerald-100">
              <div className="flex items-center gap-3 text-emerald-600 mb-6">
                <CheckCircle2 className="h-6 w-6" />
                <h3 className="text-lg font-bold">Key Strengths</h3>
              </div>
              <ul className="space-y-4">
                {report.strengths.map((s: string, i: number) => (
                  <li key={i} className="flex gap-3 text-slate-700 leading-relaxed">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[32px] bg-rose-50/50 p-8 ring-1 ring-rose-100">
              <div className="flex items-center gap-3 text-rose-600 mb-6">
                <XCircle className="h-6 w-6" />
                <h3 className="text-lg font-bold">Areas for Growth</h3>
              </div>
              <ul className="space-y-4">
                {report.weaknesses.map((w: string, i: number) => (
                  <li key={i} className="flex gap-3 text-slate-700 leading-relaxed">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-[32px] bg-white p-8 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center gap-3 text-blue-600 mb-6">
              <Lightbulb className="h-6 w-6" />
              <h3 className="text-lg font-bold">Suggestions for Improvement</h3>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {report.suggestions.map((s: string, i: number) => (
                <div key={i} className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 leading-relaxed border border-slate-100">
                  {s}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[32px] bg-slate-900 p-8 text-white">
            <div className="flex items-center gap-3 mb-6">
              <Award className="h-6 w-6 text-amber-400" />
              <h3 className="text-lg font-bold">Hiring Recommendation</h3>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Based on the analysis of your technical expertise, communication style, and problem-solving approach, 
              the AI recommends a <span className="text-white font-bold">"{report.hiringDecision}"</span> status for this candidate.
            </p>
            <button 
              onClick={() => navigate('/interview')}
              className="mt-8 w-full rounded-2xl bg-white py-4 font-bold text-slate-900 transition-all hover:bg-blue-50"
            >
              Try Another Mock Interview
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
