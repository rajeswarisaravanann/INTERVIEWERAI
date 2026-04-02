import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { 
  Mic, MicOff, Video, VideoOff, Send, 
  AlertCircle, Loader2, CheckCircle2, User, Bot, Upload, FileText, ChevronRight, Lightbulb
} from 'lucide-react';
import { geminiService } from '../services/geminiService';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
import mammoth from 'mammoth';

// Initialize PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export default function InterviewPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<'setup' | 'interview' | 'finishing'>('setup');
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [history, setHistory] = useState<{ role: 'ai' | 'user', content: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [suspiciousActivity, setSuspiciousActivity] = useState<string[]>([]);
  const [hint, setHint] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [questionCount, setQuestionCount] = useState(0);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const recognitionRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsing(true);
    try {
      let text = '';
      if (file.type === 'application/pdf') {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          text += content.items.map((item: any) => item.str).join(' ') + '\n';
        }
      } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        text = result.value;
      } else {
        text = await file.text();
      }

      // Use Gemini to clean and structure the resume text for better interview questions
      if (text.trim()) {
        const cleanedText = await geminiService.cleanResumeText(text);
        setResumeText(cleanedText);
      }
    } catch (err) {
      console.error("Error parsing file:", err);
      alert("Failed to parse file. Please paste the text manually.");
    } finally {
      setIsParsing(false);
    }
  };

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setSuspiciousActivity(prev => [...new Set([...prev, 'Tab switched / Window hidden'])]);
      }
    };
    const handleBlur = () => {
      setSuspiciousActivity(prev => [...new Set([...prev, 'Window lost focus'])]);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  useEffect(() => {
    if (step === 'interview') {
      startWebcam();
      initSpeechRecognition();
    }
    return () => {
      stopWebcam();
      recognitionRef.current?.stop();
    };
  }, [step]);

  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
      console.error("Error accessing webcam:", err);
    }
  };

  const stopWebcam = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const initSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      
      recognitionRef.current.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        const currentTranscript = (finalTranscript || interimTranscript).toLowerCase().trim();
        
        // Voice Commands
        if (currentTranscript.includes("submit answer") || currentTranscript.includes("finish answer")) {
          handleSubmitAnswer();
          return;
        }
        if (currentTranscript.includes("skip question") || currentTranscript.includes("next question")) {
          handleSkipQuestion();
          return;
        }
        if (currentTranscript.includes("request hint") || currentTranscript.includes("give me a hint")) {
          handleRequestHint();
          return;
        }

        setTranscript(finalTranscript || interimTranscript);
      };

      recognitionRef.current.onend = () => {
        if (isRecording) recognitionRef.current.start();
      };
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
    } else {
      setTranscript('');
      recognitionRef.current?.start();
    }
    setIsRecording(!isRecording);
  };

  const handleStartInterview = async () => {
    setIsLoading(true);
    try {
      const greeting = "Hello! I'm your AI interviewer. Let's begin with your first question.";
      const data = await geminiService.startInterview(resumeText, jobDescription);
      setCurrentQuestion(data.question || "");
      setHistory([{ role: 'ai', content: greeting }, { role: 'ai', content: data.question || "" }]);
      setQuestionCount(1);
      setStep('interview');
      setTimeout(() => speak(greeting), 500);
      setTimeout(() => speak(data.question || ""), 2500);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!transcript && !isRecording) return;
    setIsLoading(true);
    setHint('');
    setTranscript('');
    if (isRecording) toggleRecording();
    const answerToSubmit = transcript;
    const newHistory = [...history, { role: 'user' as const, content: answerToSubmit }];
    setHistory(newHistory);
    
    try {
      const data = await geminiService.submitAnswer(currentQuestion, answerToSubmit, newHistory);
      if (data.isFinished) {
        setStep('finishing');
        setTimeout(() => navigate('/report', { state: { history: newHistory } }), 2500);
      } else {
        setCurrentQuestion(data.nextQuestion || "");
        setHistory(prev => [...prev, { role: 'ai', content: data.nextQuestion || "" }]);
        setQuestionCount(prev => prev + 1);
        setTimeout(() => speak(data.nextQuestion || ""), 500);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkipQuestion = async () => {
    setIsLoading(true);
    setHint('');
    setTranscript('');
    try {
      const newHistory = [...history, { role: 'user' as const, content: "[Candidate skipped this question]" }];
      const data = await geminiService.submitAnswer(currentQuestion, "[Candidate skipped this question]", newHistory);
      if (data.isFinished) {
        setStep('finishing');
        setTimeout(() => navigate('/report', { state: { history: newHistory } }), 2500);
      } else {
        setCurrentQuestion(data.nextQuestion || "");
        setHistory(prev => [...prev, { role: 'ai', content: data.nextQuestion || "" }]);
        setQuestionCount(prev => prev + 1);
        setTimeout(() => speak(data.nextQuestion || ""), 500);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestHint = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const hintText = await geminiService.getHint(currentQuestion, resumeText);
      setHint(hintText);
      setTimeout(() => speak("Here's a hint: " + hintText), 300);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const speak = (text: string) => {
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    
    // Try to find a high-quality natural voice
    const preferredVoice = voices.find(v => 
      v.name.includes('Google US English') || 
      v.name.includes('Microsoft David') || 
      v.name.includes('Samantha') ||
      v.name.includes('Natural')
    );
    
    if (preferredVoice) utterance.voice = preferredVoice;
    utterance.rate = 0.95;
    utterance.pitch = 1;
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <AnimatePresence mode="wait">
        {step === 'setup' && (
          <motion.div 
            key="setup"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mx-auto max-w-4xl overflow-hidden rounded-[40px] border border-slate-200 bg-white shadow-2xl shadow-slate-200/50"
          >
            <div className="bg-slate-900 px-10 py-12 text-white">
              <h1 className="text-4xl font-black tracking-tight">Interview Preparation</h1>
              <p className="mt-4 text-lg text-slate-400">Upload your resume and provide a job description to get started with your personalized AI interview.</p>
            </div>

            <div className="p-10">
              <div className="space-y-10">
                <div className="grid gap-8 md:grid-cols-2">
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-[32px] border-2 border-dashed p-10 transition-all ${
                      isParsing ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-blue-400 hover:bg-slate-50'
                    }`}
                  >
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileUpload} 
                      className="hidden" 
                      accept=".pdf,.txt,.docx"
                    />
                    <div className="mb-6 rounded-2xl bg-blue-100 p-4 text-blue-600">
                      {isParsing ? <Loader2 className="h-8 w-8 animate-spin" /> : <Upload className="h-8 w-8" />}
                    </div>
                    <p className="text-center font-bold text-slate-900">Upload Resume</p>
                    <p className="mt-2 text-center text-sm text-slate-500">PDF, DOCX or Text files (Max 5MB)</p>
                  </div>

                  <div className="flex flex-col justify-center rounded-[32px] bg-slate-50 p-8 border border-slate-200">
                    <div className="mb-4 flex items-center gap-3 text-blue-600">
                      <FileText className="h-6 w-6" />
                      <span className="font-bold">Quick Tips</span>
                    </div>
                    <ul className="space-y-3 text-sm text-slate-600">
                      <li className="flex items-start gap-2">
                        <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
                        Ensure your microphone and camera are working.
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
                        Find a quiet place with good lighting.
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
                        Speak clearly and naturally.
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="grid gap-8 md:grid-cols-2">
                  <div>
                    <label className="mb-3 block text-sm font-bold text-slate-900 uppercase tracking-wider">Resume / Experience</label>
                    <textarea
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                      placeholder="Paste your resume content or a brief description of your experience here..."
                      className="h-48 w-full rounded-[24px] border border-slate-200 bg-slate-50 p-6 text-slate-900 transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                  <div>
                    <label className="mb-3 block text-sm font-bold text-slate-900 uppercase tracking-wider">Job Description (Optional)</label>
                    <textarea
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      placeholder="Paste the job description or target role details here to tailor the interview..."
                      className="h-48 w-full rounded-[24px] border border-slate-200 bg-slate-50 p-6 text-slate-900 transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    onClick={handleStartInterview}
                    disabled={!resumeText.trim() || isLoading}
                    className="group relative flex items-center gap-3 rounded-full bg-blue-600 px-10 py-5 text-xl font-bold text-white shadow-xl shadow-blue-500/20 transition-all hover:bg-blue-700 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
                  >
                    {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : (
                      <>
                        Start Interview
                        <ChevronRight className="h-6 w-6 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {step === 'interview' && (
          <motion.div 
            key="interview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid gap-8 lg:grid-cols-3"
          >
            {/* Main Interview Area */}
            <div className="lg:col-span-2 space-y-6">
              <div className="relative aspect-video overflow-hidden rounded-[32px] bg-slate-900 shadow-2xl">
                <video ref={videoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
                <div className="absolute top-4 left-4 flex gap-2">
                  <div className="rounded-full bg-red-600 px-3 py-1 text-[10px] font-bold text-white uppercase tracking-wider animate-pulse">Live</div>
                  <div className="rounded-full bg-black/50 px-3 py-1 text-[10px] font-bold text-white uppercase tracking-wider backdrop-blur-md">Webcam Active</div>
                </div>
                
                {suspiciousActivity.length > 0 && (
                  <div className="absolute bottom-4 left-4 right-4 rounded-xl bg-red-600/90 p-3 text-sm font-bold text-white backdrop-blur-md flex items-center gap-2">
                    <AlertCircle className="h-5 w-5" />
                    Suspicious activity detected: {suspiciousActivity.join(', ')}
                  </div>
                )}
              </div>

              <div className="rounded-[32px] bg-white p-8 shadow-xl ring-1 ring-slate-200">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-100 relative">
                    <div className={`h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold ${isSpeaking ? 'animate-pulse ring-2 ring-blue-400' : ''}`}>
                      AI
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-bold uppercase tracking-wider text-blue-600">AI Interviewer</div>
                      <div className="flex gap-2">
                        <button 
                          onClick={handleRequestHint}
                          disabled={isLoading}
                          className="text-xs font-bold text-slate-400 hover:text-blue-600 flex items-center gap-1 transition-colors disabled:opacity-50"
                        >
                          <Lightbulb className="h-3 w-3" /> {hint ? 'Hint Given' : 'Request Hint'}
                        </button>
                        <button 
                          onClick={handleSkipQuestion}
                          disabled={isLoading}
                          className="text-xs font-bold text-slate-400 hover:text-rose-600 flex items-center gap-1 transition-colors disabled:opacity-50"
                        >
                          Skip Question
                        </button>
                      </div>
                    </div>
                    <p className="mt-2 text-xl font-medium text-slate-900 leading-relaxed">
                      {currentQuestion || "Preparing your first question..."}
                    </p>
                    {hint && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-700 border border-amber-100 flex gap-2"
                      >
                        <Lightbulb className="h-4 w-4 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold">Hint: </span>
                          {hint}
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-[32px] bg-slate-50 p-8 ring-1 ring-slate-200">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-200 text-slate-600">
                    <User className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Your Answer</div>
                    <div className="mt-2 min-h-[60px] text-lg text-slate-700">
                      {transcript ? (
                        <span>{transcript}</span>
                      ) : isRecording ? (
                        <span className="text-blue-600 font-semibold flex items-center gap-2">
                          <span className="inline-block h-2 w-2 rounded-full bg-red-600 animate-pulse"></span>
                          Listening to your response...
                        </span>
                      ) : isSpeaking ? (
                        <span className="text-slate-500 italic">AI is speaking...</span>
                      ) : (
                        <span className="text-slate-400">Click the microphone to respond</span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="mt-8 flex items-center justify-center gap-4">
                  <button 
                    onClick={toggleRecording}
                    className={`flex h-16 w-16 items-center justify-center rounded-full transition-all ${isRecording ? 'bg-red-600 text-white shadow-lg shadow-red-200 animate-pulse' : 'bg-white text-slate-600 shadow-md hover:bg-slate-50'}`}
                  >
                    {isRecording ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
                  </button>
                  <button 
                    onClick={handleSubmitAnswer}
                    disabled={!transcript || isLoading}
                    className="flex items-center gap-2 rounded-full bg-blue-600 px-8 py-4 font-bold text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 disabled:opacity-50"
                  >
                    {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <><Send className="h-5 w-5" /> Submit Answer</>}
                  </button>
                </div>
                
                <div className="mt-4 text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Voice Commands: "Submit Answer", "Skip Question", "Request Hint"
                  </p>
                </div>
              </div>
            </div>

            {/* Sidebar / History */}
            <div className="space-y-6">
              <div className="rounded-[32px] bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Interview Progress</h3>
                <div className="mt-4 space-y-4">
                  {history.map((msg, i) => (
                    <div key={i} className={`flex gap-3 ${msg.role === 'ai' ? 'flex-row' : 'flex-row-reverse'}`}>
                      <div className={`h-8 w-8 shrink-0 rounded-lg flex items-center justify-center ${msg.role === 'ai' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-600'}`}>
                        {msg.role === 'ai' ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                      </div>
                      <div className={`rounded-2xl p-3 text-xs ${msg.role === 'ai' ? 'bg-blue-50 text-blue-700' : 'bg-slate-50 text-slate-700'}`}>
                        {(msg.content || "").substring(0, 100)}{(msg.content || "").length > 100 ? '...' : ''}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {step === 'finishing' && (
          <motion.div 
            key="finishing"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="h-20 w-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-6">
              <CheckCircle2 className="h-12 w-12" />
            </div>
            <h2 className="text-3xl font-bold text-slate-900">Interview Completed!</h2>
            <p className="mt-2 text-slate-600 text-lg">Generating your detailed performance report...</p>
            <Loader2 className="mt-8 h-8 w-8 animate-spin text-blue-600" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
