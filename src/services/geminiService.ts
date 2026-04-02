import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || (import.meta as any).env?.VITE_GEMINI_API_KEY || "" 
});

const DEFAULT_MODEL = "gemini-3-flash-preview";

async function callGemini(params: any, retries = 3, delay = 1000): Promise<any> {
  try {
    const response = await ai.models.generateContent(params);
    return response;
  } catch (error: any) {
    if (error?.status === "RESOURCE_EXHAUSTED" || error?.code === 429) {
      if (retries > 0) {
        console.warn(`Quota exceeded. Retrying in ${delay}ms... (${retries} retries left)`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return callGemini(params, retries - 1, delay * 2);
      }
    }
    throw error;
  }
}

export const geminiService = {
  async startInterview(resumeText: string, jobDescription?: string) {
    const prompt = `You are an expert interviewer. Based on the following resume and job description, generate the first interview question. 
    Resume: ${resumeText}
    Job Description: ${jobDescription || "General software engineering role"}
    
    Keep the question professional and engaging. Return ONLY the question text.`;

    const response = await callGemini({
      model: DEFAULT_MODEL,
      contents: prompt,
    });

    return { question: response.text };
  },

  async cleanResumeText(rawText: string) {
    const prompt = `You are a professional resume parser. Extract and structure the following raw resume text into a comprehensive profile.
    
    Strictly extract and organize the following sections:
    1. **Professional Summary**: A brief overview of the candidate's career.
    2. **Core Skills**: A categorized list of technical and soft skills.
    3. **Work Experience**: For each role, include Company, Title, Dates, and 3-5 key achievements/responsibilities.
    4. **Education**: Degrees, institutions, and graduation dates.
    5. **Projects/Certifications**: Notable projects or professional certifications.
    
    If any section is missing, omit it. Remove all formatting noise, page numbers, and contact information (emails, phone numbers, addresses) for privacy.
    
    Format the output as a clean, highly readable markdown-style text that will serve as the primary context for an AI interviewer.
    
    Raw Text:
    ${rawText}`;

    const response = await callGemini({
      model: DEFAULT_MODEL,
      contents: prompt,
    });

    return response.text || rawText;
  },

  async getHint(question: string, resumeText: string) {
    const prompt = `The candidate is struggling with this interview question: "${question}". 
    Based on their resume: ${resumeText}, provide a subtle hint or a way to structure their answer. 
    Keep it brief (1-2 sentences). Return ONLY the hint text.`;

    const response = await callGemini({
      model: DEFAULT_MODEL,
      contents: prompt,
    });

    return response.text || "Try to relate this to your previous experience.";
  },

  async submitAnswer(question: string, answer: string, history: any[]) {
    // Count the number of questions asked
    const completedQuestions = Math.floor((history.length - 1) / 2);
    const totalQuestionsAsked = completedQuestions + 1;
    const shouldFinish = totalQuestionsAsked >= 5;
    
    const prompt = `You are an expert interviewer. 
    Current Question: ${question}
    Candidate Answer: ${answer}
    Interview History: ${JSON.stringify(history)}
    Total Questions Asked: ${totalQuestionsAsked} / 5

    Analyze the answer briefly (1-2 sentences).
    ${!shouldFinish ? 'Then ask the NEXT logical interview question.' : 'Do NOT ask another question.'}
    
    Always respond with valid JSON:
    {
      "feedback": "brief analysis here",
      "nextQuestion": "${!shouldFinish ? 'your next question here' : 'null'}",
      "isFinished": ${shouldFinish}
    }`;

    const response = await callGemini({
      model: DEFAULT_MODEL,
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    const result = JSON.parse(response.text || "{}");
    // If interview is finished, remove the nextQuestion
    if (result.isFinished) {
      delete result.nextQuestion;
    }
    return result;
  },

  async getReport(history: any[]) {
    const prompt = `Analyze this interview transcript and provide a final report.
    History: ${JSON.stringify(history)}

    Provide scores (0-100) for: Technical, Communication, Confidence, Problem Solving.
    Also provide Strengths, Weaknesses, Suggestions, and a Hiring Decision.
    Format as JSON:
    {
      "scores": { "technical": 85, "communication": 90, "confidence": 80, "problemSolving": 75 },
      "strengths": ["...", "..."],
      "weaknesses": ["...", "..."],
      "suggestions": ["...", "..."],
      "hiringDecision": "Strong Hire / Hire / No Hire"
    }`;

    const response = await callGemini({
      model: DEFAULT_MODEL,
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    return JSON.parse(response.text || "{}");
  },
};
