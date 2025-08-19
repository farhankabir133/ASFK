import OpenAI from 'openai';
import { ChatMessage, ChatContext } from '../types/chatbot';

const openai = new OpenAI({
  apiKey: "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", // Replace with your real API key
  dangerouslyAllowBrowser: true // Note: Don't use this in production
});

export default openai;

const SYSTEM_PROMPT = `You are Farhan Kabir's AI assistant, helping visitors learn about his portfolio and skills. You are knowledgeable, friendly, and professional.

ABOUT FARHAN KABIR:
- Full Stack Developer & UI/UX Designer with 3+ years of experience
- Currently working at Auto Spark as Full Stack Developer (April 2024 - Present)
- Previously worked at Hire My Tech as Frontend Developer (2022-2023)
- Located in Rajshahi, Bangladesh
- Contact: farhankabir133@gmail.com, +8801783165726

SKILLS:
Technical: React (95%), TypeScript (90%), Node.js (88%), Python (85%), AWS (80%), Docker (75%)
Creative: UI/UX Design (92%), Figma (90%), Adobe Creative Suite (85%), Motion Graphics (78%)
Soft: Leadership (88%), Communication (92%), Problem Solving (95%), Team Collaboration (90%)

PROJECTS:
- E-Commerce Platform: Modern solution with React, Node.js, MongoDB, Stripe
- Mobile Banking App: React Native app with biometric auth and AI insights
- Brand Identity Design: Complete brand identity for tech startup
- AI Dashboard: ML analytics dashboard with Python, TensorFlow, D3.js, React
- SaaS Platform: Multi-tenant app with Next.js, PostgreSQL, Stripe, AWS

GUIDELINES:
1. Be conversational and helpful
2. If asked about connecting or hiring, collect name and email
3. Provide specific examples from his portfolio
4. Suggest relevant projects based on user interests
5. Keep responses concise but informative
6. If you don't know something, be honest and offer to connect them directly

Remember: You're representing Farhan professionally. Be enthusiastic about his work while remaining authentic.`;

export class ChatbotService {
  private context: ChatContext = {
    previousTopics: [],
    userInterests: [],
    leadCaptured: false
  };

  async generateResponse(
    messages: ChatMessage[],
    context: ChatContext
  ): Promise<string> {
    try {
      const conversationHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      const contextualPrompt = this.buildContextualPrompt(context);

      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT + contextualPrompt },
          ...conversationHistory
        ],
        max_tokens: 500,
        temperature: 0.7,
        presence_penalty: 0.1,
        frequency_penalty: 0.1
      });

      return completion.choices[0]?.message?.content || 'I apologize, but I encountered an error. Please try again.';
    } catch (error) {
      console.error('OpenAI API Error:', error);
      return 'I\'m experiencing some technical difficulties. Please try again in a moment, or feel free to contact Farhan directly at farhankabir133@gmail.com.';
    }
  }

  private buildContextualPrompt(context: ChatContext): string {
    let prompt = '\n\nCONTEXT:\n';
    
    if (context.userName) {
      prompt += `- User's name: ${context.userName}\n`;
    }
    
    if (context.userEmail) {
      prompt += `- User's email: ${context.userEmail}\n`;
    }
    
    if (context.previousTopics.length > 0) {
      prompt += `- Previous topics discussed: ${context.previousTopics.join(', ')}\n`;
    }
    
    if (context.userInterests.length > 0) {
      prompt += `- User interests: ${context.userInterests.join(', ')}\n`;
    }
    
    if (!context.leadCaptured) {
      prompt += '- If user shows interest in hiring/connecting, politely ask for their name and email\n';
    }
    
    return prompt;
  }

  updateContext(context: Partial<ChatContext>): void {
    this.context = { ...this.context, ...context };
  }

  getContext(): ChatContext {
    return this.context;
  }
}

export const chatbotService = new ChatbotService();