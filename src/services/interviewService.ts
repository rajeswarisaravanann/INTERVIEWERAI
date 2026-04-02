import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const interviewService = {
  async startInterview(resumeText: string, jobDescription?: string) {
    const response = await fetch("/api/interview/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resumeText, jobDescription }),
    });
    return response.json();
  },

  async submitAnswer(question: string, answer: string, history: any[]) {
    const response = await fetch("/api/interview/answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, answer, history }),
    });
    return response.json();
  },

  async getReport(history: any[]) {
    const response = await fetch("/api/interview/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ history }),
    });
    return response.json();
  },
};
