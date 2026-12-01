import { Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

@Injectable({
    providedIn: 'root'
})
export class SeoService {

    constructor(private meta: Meta, private title: Title) { }

    updateTitle(title: string) {
        this.title.setTitle(title);
    }

    updateMetaTags(config: {
        title?: string;
        description?: string;
        keywords?: string;
        image?: string;
        url?: string;
        type?: string;
    }) {
        if (config.title) {
            this.updateTitle(config.title);
            this.meta.updateTag({ property: 'og:title', content: config.title });
            this.meta.updateTag({ name: 'twitter:title', content: config.title });
        }

        if (config.description) {
            this.meta.updateTag({ name: 'description', content: config.description });
            this.meta.updateTag({ property: 'og:description', content: config.description });
            this.meta.updateTag({ name: 'twitter:description', content: config.description });
        }

        if (config.keywords) {
            this.meta.updateTag({ name: 'keywords', content: config.keywords });
        }

        if (config.image) {
            this.meta.updateTag({ property: 'og:image', content: config.image });
            this.meta.updateTag({ name: 'twitter:image', content: config.image });
        }

        if (config.url) {
            this.meta.updateTag({ property: 'og:url', content: config.url });
            this.meta.updateTag({ name: 'twitter:url', content: config.url });
        }

        if (config.type) {
            this.meta.updateTag({ property: 'og:type', content: config.type });
        }
    }

    addStructuredData(data: any) {
        // Remove previous dynamic structured data without removing static JSON-LD blocks
        const existingScript = document.querySelector('script[type="application/ld+json"][data-dynamic-seo="true"]');
        if (existingScript) {
            existingScript.remove();
        }

        // Add new dynamic structured data
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-dynamic-seo', 'true');
        script.text = JSON.stringify(data);
        document.head.appendChild(script);
    }
}
