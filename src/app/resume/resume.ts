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
  readonly sectionExpanded = signal<Record<ResumeSectionKey, boolean>>({
    availability: true,
    summary: true,
    experience: true,
    earlierExperience: false,
    projects: false,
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
        title: `${resume.profile.name} - Senior Software Engineer | Applied AI`,
        description: `AI-assisted full-stack engineer in Concord, MA. Open to contract, part-time, and hybrid work in Concord, Cambridge, and Lowell. Angular, TypeScript, C#, Firebase, Gemini, and RAG.`,
        keywords: `Joseph Beyer, Software Engineer, Concord MA, Cambridge MA, Lowell MA, Contract, Part-time, Hybrid, Angular, TypeScript, C#, Gemini, RAG, Cursor IDE, Firebase, Full Stack, AI-assisted Development`,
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
        "jobTitle": "Senior Software Engineer",
        "description": "AI-assisted full-stack engineer in Concord, MA. Open to contract, part-time, and hybrid work in Concord, Cambridge, and Lowell.",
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
          ...(resume.technical_summary?.ai_ml_leadership || []),
          ...(resume.technical_summary?.frontend_development || []),
          ...(resume.technical_summary?.backend_development || []),
          ...(resume.technical_summary?.cloud_devops || []),
          ...(resume.technical_summary?.automation_tools || []),
          ...(resume.technical_summary?.development_tools || [])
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
