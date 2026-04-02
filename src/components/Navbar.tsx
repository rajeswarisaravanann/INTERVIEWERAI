import { Link, useNavigate } from 'react-router-dom';
import { Bot, LogOut, User } from 'lucide-react';

interface NavbarProps {
  user: { email: string } | null;
  onLogout: () => void;
}

export default function Navbar({ user, onLogout }: NavbarProps) {
  const navigate = useNavigate();

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-12">
          <Link to="/" className="flex items-center gap-2.5 transition-transform hover:scale-105">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-200">
              <Bot className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-black tracking-tight text-slate-900">InterviewAI</span>
          </Link>
          
          <div className="hidden items-center gap-8 md:flex">
            {['Home', 'Features', 'Pricing', 'FAQ', 'History'].map((item) => {
              const isLandingSection = ['Features', 'Pricing', 'FAQ'].includes(item);
              const path = item === 'Home' ? '/' : item === 'History' ? '/dashboard' : `/#${item.toLowerCase()}`;
              
              return (
                <Link 
                  key={item} 
                  to={path} 
                  className="text-sm font-bold text-slate-500 transition-colors hover:text-blue-600"
                >
                  {item}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-6">
              <Link to="/dashboard" className="hidden lg:flex items-center gap-3 rounded-full bg-slate-50 px-4 py-2 border border-slate-100 transition-colors hover:bg-slate-100">
                <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                  <User className="h-4 w-4" />
                </div>
                <span className="text-sm font-bold text-slate-700">{user.email}</span>
              </Link>
              <button 
                onClick={() => { onLogout(); navigate('/'); }}
                className="flex items-center gap-2 rounded-full bg-slate-900 px-6 py-2.5 text-sm font-bold text-white transition-all hover:bg-slate-800 hover:scale-105 active:scale-95"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-sm font-bold text-slate-600 transition-colors hover:text-blue-600">Login</Link>
              <Link 
                to="/signup" 
                className="rounded-full bg-blue-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 hover:scale-105 active:scale-95"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
