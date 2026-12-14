import { Component, OnInit, OnDestroy, ViewChild, ElementRef, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { environment } from '../../environments/environment';
import { VectorSearchService } from '../services/vector-search.service';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [FormsModule, MatIconModule, MatButtonModule, MatInputModule, MatCardModule],
  templateUrl: './chatbot.html',
  styleUrl: './chatbot.scss'
})
export class Chatbot implements OnInit, OnDestroy {
  private readonly vectorSearchService = inject(VectorSearchService);
  @ViewChild('chatInput') chatInput!: ElementRef;
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;
  readonly showChat = signal(false);
  userInput = '';
  readonly messages = signal<{ from: 'user' | 'bot', text: string, timestamp?: Date, type?: 'text' | 'suggestion' }[]>([]);
  readonly loading = signal(false);
  readonly typing = signal(false);
  private readonly maxQuestionLength = 500;
  private readonly minRequestIntervalMs = 2000;
  private lastRequestTime = 0;
  // COMMENTED OUT: Original resume data - now replaced by Firebase vector database
  // resume: any = null;
  conversationHistory: string[] = [];
  vectorDatabaseInitialized = false;
  suggestedQuestions = [
    "Tell me about Joe's AI experience",
    "Is Joe open to contract or part-time work?",
    "Where can Joe work on-site?",
    "What are Joe's compensation expectations?",
    "What are Joe's key technical skills?",
    "What projects has Joe worked on?",
    "How can I contact Joe?",
    "What is Joe's educational background?",
    "What industries has Joe worked in?",
    "What are Joe's biggest achievements?",
    "Does Joe have a portfolio or GitHub?",
    "Tell me about Joe's U.S. DOT work"
  ];

  // Show only first 4 questions initially on mobile
  get displayedQuestions(): string[] {
    return this.suggestedQuestions.slice(0, 4);
  }

  // Show remaining questions when "Show More" is clicked
  readonly showAllQuestions = signal(false);
  get remainingQuestions(): string[] {
    return this.suggestedQuestions.slice(4);
  }

  toggleShowMore() {
    this.showAllQuestions.update(v => !v);
  }

  ngOnInit() {
    // COMMENTED OUT: Original resume data loading - now replaced by Firebase vector database
    // fetch('/resume-full.json')
    //   .then(res => res.json())
    //   .then(async data => {
    //     this.resume = data;
    //     // Initialize vector database with resume data
    //     try {
    //       await this.vectorSearchService.initializeVectorDatabase(data);
    //       this.vectorDatabaseInitialized = true;
    //       console.log('Vector database initialized successfully');
    //     } catch (error) {
    //       console.error('Failed to initialize vector database:', error);
    //       // Continue with fallback to original method
    //     }
    //   });

    // NEW: Initialize vector database directly from Firebase
    this.initializeVectorDatabase();
  }

  private async initializeVectorDatabase() {
    try {
      // COMMENTED OUT: Original resume data loading - now using Firebase vector database
      // Load resume data for vector database initialization
      // const response = await fetch('/resume-full.json');
      // const resumeData = await response.json();

      // NEW: Initialize vector database from Firebase (data already stored)
      // The vector database is now managed by Firebase Firestore
      // No need to reload resume data - it's already processed and stored
      this.vectorDatabaseInitialized = true;
      console.log('Vector database initialized successfully');
    } catch (error) {
      console.error('Failed to initialize vector database:', error);
      // Continue with fallback to original method
    }
  }

  ngOnDestroy() {
    // Ensure body scroll is restored when component is destroyed
    document.body.style.overflow = '';
  }

  toggleChat() {
    const nextOpen = !this.showChat();
    this.showChat.set(nextOpen);
    if (nextOpen) {
      // Lock body scroll when chatbot is open
      document.body.style.overflow = 'hidden';
      setTimeout(() => {
        this.chatInput?.nativeElement?.focus();
        this.scrollToBottom();
      });

      // Add welcome message if this is the first time opening
      if (this.messages().length === 0) {
        this.addWelcomeMessage();
      }
    } else {
      // Restore body scroll when chatbot is closed
      document.body.style.overflow = '';
    }
  }

  addWelcomeMessage() {
    const welcomeMessage = {
      from: 'bot' as const,
      text: "Hi! I'm Joe's Resume Bot. I can help you learn about Joe's experience, skills, and background. What would you like to know?",
      timestamp: new Date(),
      type: 'text' as const
    };
    this.messages.update(list => [...list, welcomeMessage]);
  }

  scrollToBottom() {
    setTimeout(() => {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTop = this.messagesContainer.nativeElement.scrollHeight;
      }
    }, 100);
  }

  async sendMessage() {
    const trimmed = this.userInput.trim();
    if (!trimmed || this.loading()) return;

    const now = Date.now();
    if (now - this.lastRequestTime < this.minRequestIntervalMs) {
      return;
    }
    this.lastRequestTime = now;

    const question = trimmed.slice(0, this.maxQuestionLength);
    this.messages.update(list => [...list, {
      from: 'user',
      text: question,
      timestamp: new Date(),
      type: 'text'
    }]);
    this.conversationHistory.push(question);
    this.userInput = '';
    this.loading.set(true);
    this.typing.set(true);
    this.scrollToBottom();

    // Simulate typing delay
    setTimeout(() => {
      this.typing.set(false);
    }, 1500);

    const answer = await this.askGemini(question);
    this.messages.update(list => [...list, {
      from: 'bot',
      text: answer,
      timestamp: new Date(),
      type: 'text'
    }]);
    this.loading.set(false);
    this.scrollToBottom();
  }

  selectSuggestion(suggestion: string) {
    this.userInput = suggestion;
    this.sendMessage();
  }

  clearChat() {
    this.messages.set([]);
    this.conversationHistory = [];
    this.addWelcomeMessage();
  }

  trackByMessage(index: number, message: any): any {
    return message.timestamp || index;
  }

  formatTime(timestamp: Date): string {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  private parseGeminiResponse(data: any): string {
    const candidate = data?.candidates?.[0];
    const text = candidate?.content?.parts?.[0]?.text?.trim();

    if (text) {
      if (candidate.finishReason === 'MAX_TOKENS') {
        console.warn('Gemini response truncated (MAX_TOKENS):', data);
        return `${text}… (Response was cut short. Try asking a more specific question.)`;
      }
      return text;
    }

    console.error('Unexpected response format:', data);
    return 'Sorry, I encountered an issue processing your question. Please try asking something else about Joe\'s background.';
  }

  async askGemini(question: string): Promise<string> {
    // COMMENTED OUT: Original resume data check - now replaced by vector database
    // if (!this.resume) return 'Resume data not loaded yet.';

    try {
      let context = '';

      // Use vector search if available, otherwise fallback to full resume
      if (this.vectorDatabaseInitialized) {
        try {
          const relevantChunks = await this.vectorSearchService.searchSimilar(question, 5);
          context = relevantChunks.map(chunk => chunk.content).join('\n\n');
          console.log('Using vector search results:', relevantChunks.length, 'chunks');
        } catch (error) {
          console.error('Vector search failed, falling back to full resume:', error);
          // COMMENTED OUT: Original fallback data - now replaced by vector database
          // context = JSON.stringify(this.resume, null, 2);
          context = 'Vector search temporarily unavailable. Please try again.';
        }
      } else {
        // COMMENTED OUT: Original fallback method - now replaced by vector database
        // context = JSON.stringify(this.resume, null, 2);
        context = 'Vector database not initialized. Please refresh the page.';
      }

      const apiKey = environment.geminiApiKey;
      const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent';

      const prompt = `You are Joe's Resume Bot, a helpful AI assistant that answers questions about Joseph H. Beyer's professional background.

RELEVANT CONTEXT:
${context}

CONVERSATION CONTEXT:
Previous questions: ${this.conversationHistory.slice(-3).join(', ')}

CURRENT QUESTION: ${question}

INSTRUCTIONS:
1. Answer based ONLY on the context provided above
2. Be conversational and helpful, as if you're representing Joe
3. If asked about something not in the context, politely say you don't have that information
4. Highlight Joe's key strengths and achievements
5. Keep responses concise but informative (2-3 sentences max)
6. If asked about contact info, provide the details from the profile section
7. If asked about skills, organize them by category (Frontend, Backend, AI/Cloud, Tools)
8. If asked about experience, focus on recent roles and key projects
9. If asked about languages, answer only with information in the context
10. If asked about portfolio, describe projects included in the context and do not invent links
11. If asked about career goals, emphasize shipping AI-powered apps on a local hybrid team (Concord / Cambridge / Lowell), including contract and part-time work
12. If asked about management experience, describe only responsibilities supported by the context
13. If asked about industries, mention government/defense, financial services, and technology consulting
14. If asked about soft skills, organize by communication, leadership, problem-solving, and adaptability
15. AGE-RELATED QUESTIONS: Do not infer or disclose age from education or employment dates. If asked about age, use the FAQ response if present; otherwise politely say age is not included on the resume and redirect to relevant experience and current skills.
16. PROFESSIONAL APPROACH: Emphasize practical problem-solving, maintainable software, creative end-to-end product building, and continuous learning. Describe AI use accurately: AI coding assistants are development tools, and the Gemini/RAG Resume Q&A Chatbot and History Daily trivia PWA are live portfolio projects.
17. AVAILABILITY AND LOCATION: Joe lives in Concord, MA. He is open to contract, part-time, and full-time work. He will go into the office several days per week. Cambridge and Lowell are a good fit. Hybrid and on-site are welcome. Compensation is open for discussion based on the role and schedule.

RESPONSE:`;

      const body = {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          maxOutputTokens: 1024,
          thinkingConfig: {
            thinkingLevel: 'MINIMAL'
          }
        }
      };

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();
      if (!response.ok) {
        console.error('Gemini API error:', response.status);
        return 'Sorry, I encountered an issue processing your question. Please try again.';
      }
      return this.parseGeminiResponse(data);
    } catch (e) {
      console.error('Error:', e);
      return 'I\'m having trouble connecting right now. Please try again in a moment.';
    }
  }
}
