import { Component, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { SeoService } from '../services/seo.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [MatCardModule, MatTabsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.scss'
})
export class Contact implements OnInit {
  constructor(private seoService: SeoService) { }

  ngOnInit() {
    this.seoService.updateMetaTags({
      title: 'Contact Joseph H. Beyer - Senior Software Engineer',
      description: 'Contact Joseph H. Beyer in Concord, MA. Open to contract, part-time, and hybrid software engineering in Concord, Cambridge, and Lowell.',
      keywords: 'Contact Joseph Beyer, Concord MA, Cambridge MA, Lowell MA, Contract, Part-time, Hybrid, Software Engineer',
      url: 'https://joebeyerresume.web.app/contact',
      type: 'website'
    });
  }
}
