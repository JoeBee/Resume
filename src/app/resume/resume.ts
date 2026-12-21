import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { Chatbot } from '../chatbot/chatbot';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { SeoService } from '../services/seo.service';

type ResumeSectionKey =
  | 'availability'
  | 'summary'
  | 'experience'
  | 'earlierExperience'
  | 'projects'
  | 'technical'
  | 'achievements'
  | 'education'
  | 'training';

export interface PortfolioAppCard {
  name: string;
  subtitle: string;
  url: string;
  icon: string;
  tags: string[];
}

@Component({
  selector: 'app-resume',
  standalone: true,
  imports: [MatCardModule, Chatbot, MatTabsModule, MatIconModule, MatButtonModule, MatChipsModule],
  templateUrl: './resume.html',
  styleUrl: './resume.scss'
})
export class Resume implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly seoService = inject(SeoService);
  readonly resumeData = signal<any>(null);
  readonly portfolioApps: PortfolioAppCard[] = [
    {
      name: 'Hi Marine Invoicing',
      subtitle: 'Maritime RFQ & .xlsm invoicing',
      url: 'https://himarine-invoicing.web.app',
      icon: 'assets/bcjj-icons/hi-marine-invoicing.png',
      tags: ['Angular 21', 'ExcelJS', 'Firebase']
    },
    {
      name: "Joe Beyer's Resume",
      subtitle: 'Interactive RAG chatbot & PDF',
      url: 'https://joebeyerresume.web.app',
      icon: 'assets/bcjj-icons/joe-beyer-resume.jpg',
      tags: ['Gemini / RAG', 'Angular 21', 'Firestore']
    },
    {
      name: 'History Daily',
      subtitle: 'AI-graded daily history trivia',
      url: 'https://history-daily.com/',
      icon: 'assets/bcjj-icons/history-daily.png',
      tags: ['Gemini API', 'Angular 17', 'PWA']
    },
    {
      name: 'Citizenship Daily',
      subtitle: 'Daily U.S. citizenship quiz',
      url: 'https://citizenship-daily-ef3e3.web.app/',
      icon: 'assets/bcjj-icons/citizenship-daily.png',
      tags: ['Angular 20', 'Cloud Functions']
    },
    {
      name: 'Starry Fables',
      subtitle: 'GPS/compass 88-constellation guide',
      url: 'https://joebee.github.io/StarryFables/',
      icon: 'assets/bcjj-icons/starry-fables.png',
      tags: ['Vanilla JS', 'Web Speech', 'AR / PWA']
    },
    {
      name: 'Spirit Animal Detector',
      subtitle: '18-language kids’ photo PWA',
      url: 'https://joebee.github.io/SpiritAnimalApp/',
      icon: 'assets/bcjj-icons/spirit-animal-detector.png',
      tags: ['Vanilla JS', 'Web Audio', 'PWA']
    },
    {
      name: 'Jason Pratt Music',
      subtitle: 'Official musician site & PWA',
      url: 'https://jasonprattmusic.com/',
      icon: 'assets/bcjj-icons/jason-pratt-music.png',
      tags: ['Vanilla JS', 'Audio/Video', 'PWA']
    },
    {
      name: "Joe's Races",
      subtitle: '250-event running archive PWA',
      url: 'https://joebee.github.io/Races/',
      icon: 'assets/bcjj-icons/joes-races.png',
      tags: ['Vanilla JS', 'Offline PWA']
    }
  ];

  readonly sectionExpanded = signal<Record<ResumeSectionKey, boolean>>({
    availability: true,
    summary: true,
    experience: true,
    earlierExperience: false,
    projects: true,
    technical: true,
    achievements: true,
    education: true,
    training: true
  });

  isSectionExpanded(key: ResumeSectionKey): boolean {
    return this.sectionExpanded()[key];
  }

  toggleSection(key: ResumeSectionKey) {
    this.sectionExpanded.update(state => ({
      ...state,
      [key]: !state[key]
    }));
  }

  ngOnInit() {
    this.http.get('/resume-abbrev.json').subscribe(data => {
      this.resumeData.set(data);
      this.updateSEO();
    });
  }

  updateSEO() {
    const resume = this.resumeData();
    if (resume && resume.profile && resume.technical_summary) {
      // Update meta tags
      this.seoService.updateMetaTags({
        title: `${resume.profile.name} - Senior Software & Data Engineer | Angular, JS/TS, .NET & Apps Script`,
        description: `Senior Software & Data Engineer in Concord, MA. Angular, JavaScript/TypeScript, .NET, SQL Server, Firebase, Excel/VBA, Google Sheets & Apps Script, plus validated, human-reviewed applied AI.`,
        keywords: `Joseph Beyer, Senior Software Engineer, Data Engineer, Data Management, Angular, JavaScript, TypeScript, C#, .NET, Excel, VBA, Google Sheets, Apps Script, Firebase, Gemini, RAG, Human-Reviewed AI, bcjj.com, Concord MA, Cambridge MA, Lowell MA`,
        image: 'https://joebeyerresume.web.app/assets/JoeProfileLinkedIn.jpg',
        url: 'https://joebeyerresume.web.app/',
        type: 'profile'
      });

      const sameAs: string[] = [];
      if (resume.profile.linkedin) {
        sameAs.push(`https://${resume.profile.linkedin}`);
      }
      if (resume.profile.github) {
        sameAs.push(`https://${resume.profile.github}`);
      }

      // Add dynamic structured data
      const structuredData = {
        "@context": "https://schema.org",
        "@type": "Person",
        "name": resume.profile.name,
        "jobTitle": "Senior Software & Data Engineer",
        "description": "Senior Software & Data Engineer in Concord, MA specializing in Angular, JavaScript/TypeScript, .NET, data management, Excel/VBA, Google Sheets & Apps Script, and validated, human-reviewed applied AI.",
        "url": "https://joebeyerresume.web.app/",
        "image": "https://joebeyerresume.web.app/assets/JoeProfileLinkedIn.jpg",
        "email": resume.profile.email,
        "telephone": resume.profile.phone,
        "sameAs": sameAs,
        "address": {
          "@type": "PostalAddress",
          "addressLocality": "Concord",
          "addressRegion": "MA",
          "postalCode": "01742",
          "addressCountry": "US"
        },
        "knowsAbout": [
          ...(resume.technical_summary?.data_management || []),
          ...(resume.technical_summary?.frontend_development || []),
          ...(resume.technical_summary?.backend_development || []),
          ...(resume.technical_summary?.ai_ml_leadership || [])
        ]
      };

      this.seoService.addStructuredData(structuredData);
    }
  }

  scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  scrollToBottom() {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: 'smooth'
    });
  }

  scrollToSection(sectionId: string) {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  }

  getCategoryIcon(category: string): string {
    const iconMap: { [key: string]: string } = {
      'Applied AI & Development': 'psychology',
      'AI/ML Innovation': 'psychology',
      'Performance & Efficiency': 'speed',
      'Government & Defense': 'security',
      'Financial Services': 'account_balance',
      'International Impact': 'public'
    };
    return iconMap[category] || 'star';
  }
}
