import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { 
  Plus, History, ChevronRight, Bot
} from 'lucide-react';

const recentInterviews: any[] = [];

export default function Dashboard({ user }: { user: { email: string; name?: string } }) {
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-12">
        {/* Header Section */}
        <div className="flex flex-col items-center text-center gap-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-full bg-blue-50 p-4 text-blue-600"
          >
            <Bot className="h-12 w-12" />
          </motion.div>
          <div>
            <h1 className="text-4xl font-black tracking-tight text-slate-900">Welcome back, {user.name || user.email.split('@')[0]}!</h1>
            <p className="mt-2 text-lg font-medium text-slate-500">Ready to master your next interview?</p>
          </div>
          <button 
            onClick={() => navigate('/interview')} 
            className="group flex items-center justify-center gap-3 rounded-full bg-blue-600 px-10 py-5 text-xl font-bold text-white shadow-2xl shadow-blue-200 transition-all hover:bg-blue-700 hover:scale-105 active:scale-95"
          >
            <Plus className="h-6 w-6 transition-transform group-hover:rotate-90" /> 
            Start New Interview
          </button>
        </div>

        {/* History Module */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.2 }}
          className="rounded-[40px] bg-white p-8 shadow-xl ring-1 ring-slate-200"
        >
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-slate-100 p-2 text-slate-600">
                <History className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-black text-slate-900">Interview History</h2>
            </div>
            <span className="rounded-full bg-slate-100 px-4 py-1 text-xs font-bold text-slate-500">
              {recentInterviews.length} Sessions
            </span>
          </div>

          <div className="space-y-4">
            {recentInterviews.map((interview) => (
              <div 
                key={interview.id} 
                className="group flex items-center justify-between rounded-3xl border border-slate-100 bg-slate-50/50 p-6 transition-all hover:bg-white hover:shadow-lg hover:border-blue-100 cursor-pointer"
                onClick={() => navigate(`/report`)}
              >
                <div className="flex items-center gap-5">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 group-hover:ring-blue-200 transition-all">
                    <Bot className="h-7 w-7 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{interview.role}</div>
                    <div className="text-sm font-medium text-slate-500">{interview.date}</div>
                  </div>
                </div>
                <div className="flex items-center gap-8">
                  <div className="text-right">
                    <div className="text-2xl font-black text-slate-900">{interview.score}%</div>
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-600">{interview.status}</div>
                  </div>
                  <div className="rounded-full bg-slate-100 p-2 text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-all">
                    <ChevronRight className="h-5 w-5" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {recentInterviews.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-slate-500 font-medium">No interview history yet. Start your first session above!</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
