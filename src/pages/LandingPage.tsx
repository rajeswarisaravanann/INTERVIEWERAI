import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Mic, FileText, Zap, ShieldCheck, BarChart3, ArrowRight, Play, Apple, Bot, CheckCircle2 } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col overflow-hidden">
      {/* Hero Section */}
      <section className="relative px-4 pt-20 pb-32 sm:px-6 lg:px-8 lg:pt-32">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-[40%] left-[20%] h-[1000px] w-[1000px] rounded-full bg-blue-50/50 blur-3xl" />
          <div className="absolute top-[20%] -right-[10%] h-[800px] w-[800px] rounded-full bg-indigo-50/50 blur-3xl" />
        </div>

        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-600 ring-1 ring-inset ring-blue-600/20">
                <span className="flex h-2 w-2 rounded-full bg-blue-600" />
                New: AI Voice Interviews
              </div>
              <h1 className="mt-6 text-5xl font-bold tracking-tight text-slate-900 sm:text-6xl">
                Ace your next interview with <span className="text-blue-600">AI</span>
              </h1>
              <p className="mt-6 text-lg leading-8 text-slate-600">
                Prepare and practice your interview skills with our intelligent AI coach. 
                Get real-time feedback, resume analysis, and detailed performance reports.
              </p>
              <div className="mt-10 flex flex-wrap gap-4">
                <Link 
                  to="/signup" 
                  className="flex items-center gap-2 rounded-full bg-blue-600 px-8 py-4 text-lg font-semibold text-white transition-all hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-200"
                >
                  Get Started <ArrowRight className="h-5 w-5" />
                </Link>
                <div className="flex gap-3">
                  <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 transition-colors hover:bg-slate-50">
                    <Apple className="h-5 w-5" />
                    <div className="text-left">
                      <div className="text-[10px] text-slate-500">Download on the</div>
                      <div className="text-xs font-bold">App Store</div>
                    </div>
                  </button>
                  <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 transition-colors hover:bg-slate-50">
                    <Play className="h-5 w-5 fill-current" />
                    <div className="text-left">
                      <div className="text-[10px] text-slate-500">Get it on</div>
                      <div className="text-xs font-bold">Google Play</div>
                    </div>
                  </button>
                </div>
              </div>

              <div className="mt-12 flex items-center gap-8 opacity-50 grayscale">
                <img src="https://upload.wikimedia.org/wikipedia/commons/4/44/Product_Hunt_Logo.svg" alt="Product Hunt" className="h-6" referrerPolicy="no-referrer" />
                <span className="text-xl font-bold">Toolify</span>
                <span className="text-xl font-bold italic">Startup Fame</span>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="relative z-10 overflow-hidden rounded-[40px] bg-white p-3 shadow-2xl shadow-blue-200/50 ring-1 ring-slate-200">
                <img 
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=1000" 
                  alt="Professional AI Interview" 
                  className="rounded-[32px] object-cover aspect-[4/3]"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute bottom-10 left-10 right-10 rounded-3xl bg-white/80 p-6 backdrop-blur-xl shadow-2xl ring-1 ring-white/50">
                  <div className="flex items-center gap-5">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 shadow-lg shadow-blue-200">
                      <Mic className="h-7 w-7 text-white" />
                    </div>
                    <div>
                      <div className="text-base font-bold text-slate-900">AI Interview in Progress</div>
                      <div className="text-sm text-slate-500">Analyzing communication & sentiment...</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-blue-400/10 blur-3xl" />
              <div className="absolute -left-12 -bottom-12 h-64 w-64 rounded-full bg-indigo-400/10 blur-3xl" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative py-24 sm:py-32 bg-slate-50/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-base font-semibold leading-7 text-blue-600 uppercase tracking-widest">The Platform</h2>
            <p className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Master the art of the interview
            </p>
            <p className="mt-6 text-lg leading-8 text-slate-600">
              Our comprehensive suite of AI-driven tools provides everything you need to prepare, practice, and perfect your performance.
            </p>
          </div>

          <div className="mt-20 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "AI Voice Interview",
                desc: "Engage in natural, real-time conversations with our AI coach that adapts to your unique answers and experience.",
                icon: Mic,
                color: "bg-blue-600 shadow-blue-200"
              },
              {
                title: "Resume Analysis",
                desc: "Deep-dive analysis of your professional background to generate highly relevant, role-specific questions.",
                icon: FileText,
                color: "bg-indigo-600 shadow-indigo-200"
              },
              {
                title: "Real-time Feedback",
                desc: "Receive immediate, actionable insights on your communication style, confidence levels, and technical accuracy.",
                icon: Zap,
                color: "bg-amber-500 shadow-amber-200"
              },
              {
                title: "Integrity Monitoring",
                desc: "Advanced behavioral analysis ensures a professional environment, maintaining the highest standards of practice.",
                icon: ShieldCheck,
                color: "bg-emerald-600 shadow-emerald-200"
              },
              {
                title: "Performance Analytics",
                desc: "Comprehensive scoring across multiple dimensions with detailed growth paths and hiring probability metrics.",
                icon: BarChart3,
                color: "bg-rose-600 shadow-rose-200"
              },
              {
                title: "Role-Specific Tracks",
                desc: "Tailored interview paths for Software Engineering, Product, Design, and Executive leadership roles.",
                icon: Bot,
                color: "bg-purple-600 shadow-purple-200"
              }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -8 }}
                className="group relative rounded-[40px] border border-slate-200 bg-white p-10 shadow-sm transition-all hover:shadow-2xl hover:shadow-slate-200/50"
              >
                <div className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-lg ${feature.color}`}>
                  <feature.icon className="h-7 w-7" />
                </div>
                <h3 className="mt-8 text-2xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{feature.title}</h3>
                <p className="mt-4 text-slate-600 leading-relaxed text-base">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-base font-semibold leading-7 text-blue-600 uppercase tracking-widest">Pricing</h2>
            <p className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Simple, transparent pricing
            </p>
            <p className="mt-6 text-lg leading-8 text-slate-600">
              Choose the plan that's right for your career goals.
            </p>
          </div>

          <div className="mt-20 grid gap-8 lg:grid-cols-3">
            {[
              {
                name: "Free",
                price: "$0",
                desc: "Perfect for trying out the platform.",
                features: ["3 AI Interviews / month", "Basic Resume Analysis", "Email Support"],
                cta: "Get Started",
                popular: false
              },
              {
                name: "Pro",
                price: "$29",
                desc: "For serious candidates ready to land a job.",
                features: ["Unlimited AI Interviews", "Advanced Performance Reports", "Priority Support", "Custom Interview Tracks"],
                cta: "Go Pro",
                popular: true
              },
              {
                name: "Enterprise",
                price: "Custom",
                desc: "For teams and recruitment agencies.",
                features: ["Bulk Interview Credits", "Team Analytics Dashboard", "API Access", "Dedicated Account Manager"],
                cta: "Contact Sales",
                popular: false
              }
            ].map((plan, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`relative flex flex-col rounded-[40px] border p-10 ${plan.popular ? 'border-blue-600 bg-slate-900 text-white shadow-2xl shadow-blue-200' : 'border-slate-200 bg-white text-slate-900'}`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-4 py-1 text-xs font-bold uppercase tracking-widest text-white">
                    Most Popular
                  </div>
                )}
                <h3 className="text-2xl font-black">{plan.name}</h3>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-5xl font-black tracking-tight">{plan.price}</span>
                  {plan.price !== "Custom" && <span className="text-sm font-bold opacity-60">/month</span>}
                </div>
                <p className="mt-4 text-sm font-medium opacity-70">{plan.desc}</p>
                <ul className="mt-8 space-y-4 flex-1">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-3 text-sm font-bold">
                      <CheckCircle2 className={`h-5 w-5 ${plan.popular ? 'text-blue-400' : 'text-blue-600'}`} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link 
                  to="/signup"
                  className={`mt-10 rounded-2xl py-4 text-sm font-black transition-all text-center ${plan.popular ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-slate-100 text-slate-900 hover:bg-slate-200'}`}
                >
                  {plan.cta}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24 sm:py-32 bg-slate-50/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-base font-semibold leading-7 text-blue-600 uppercase tracking-widest">FAQ</h2>
            <p className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Frequently Asked Questions
            </p>
          </div>

          <div className="mt-20 grid gap-8 lg:grid-cols-2">
            {[
              {
                q: "How does the AI interviewer work?",
                a: "Our AI uses advanced natural language processing to understand your resume and the job description. It generates realistic questions and analyzes your spoken answers for content, tone, and confidence."
              },
              {
                q: "Is my data secure?",
                a: "Yes, we take privacy seriously. Your resume and interview recordings are encrypted and used only to provide you with feedback. We never share your personal data with third parties."
              },
              {
                q: "Can I practice for specific roles?",
                a: "Absolutely! You can provide a job description for any role, and our AI will tailor the interview questions specifically to that position and industry."
              },
              {
                q: "What kind of feedback will I receive?",
                a: "You'll get a detailed report covering technical accuracy, communication skills, confidence, and problem-solving. We also provide specific suggestions for improvement."
              }
            ].map((faq, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="rounded-[32px] bg-white p-8 shadow-sm ring-1 ring-slate-200"
              >
                <h3 className="text-lg font-black text-slate-900">{faq.q}</h3>
                <p className="mt-4 text-slate-600 leading-relaxed font-medium">{faq.a}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 py-24 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[56px] bg-slate-900 px-8 py-24 text-center text-white shadow-3xl">
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-0 left-0 h-full w-full bg-[radial-gradient(circle_at_50%_50%,rgba(37,99,235,0.15),transparent_70%)]" />
          </div>
          <h2 className="text-4xl font-extrabold sm:text-6xl tracking-tight">Ready to land your <span className="text-blue-500">dream job?</span></h2>
          <p className="mx-auto mt-8 max-w-2xl text-xl text-slate-400 leading-relaxed">
            Join 50,000+ candidates who have accelerated their careers with InterviewAI. 
            Start your first mock interview in seconds.
          </p>
          <div className="mt-12 flex flex-col items-center justify-center gap-6 sm:flex-row">
            <Link 
              to="/signup" 
              className="rounded-full bg-blue-600 px-10 py-5 text-xl font-bold text-white shadow-xl shadow-blue-500/20 transition-all hover:bg-blue-700 hover:scale-105 active:scale-95"
            >
              Get Started for Free
            </Link>
            <Link 
              to="/login" 
              className="rounded-full border border-slate-700 bg-slate-800/50 px-10 py-5 text-xl font-bold text-white backdrop-blur-md transition-all hover:bg-slate-800"
            >
              Sign In
            </Link>
          </div>
          <div className="mt-12 flex items-center justify-center gap-8 text-sm font-medium text-slate-500">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-blue-500" />
              No credit card required
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-blue-500" />
              Cancel anytime
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-2 text-xl font-bold text-blue-600">
            <Bot className="h-8 w-8" />
            <span>InterviewAI</span>
          </div>
          <p className="mt-4 text-sm text-slate-500">
            © 2026 InterviewAI. All rights reserved. Built with precision and AI.
          </p>
        </div>
      </footer>
    </div>
  );
}
