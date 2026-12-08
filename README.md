# Joseph H. Beyer – Interactive Resume & RAG Chatbot

**Live Site:** [https://joebeyerresume.web.app](https://joebeyerresume.web.app)

An interactive web resume and personal portfolio application built with **Angular 21**, **Firebase**, and the **Google Gemini API**. Visitors can browse structured resume sections, download a PDF copy, or ask questions through an AI chatbot powered by retrieval-augmented generation (RAG) over embedded resume chunks stored in Cloud Firestore.

## Tech Stack

- **Frontend:** Angular 21 (standalone components, Signals, `@if`/`@for` control flow), TypeScript 5.9, Angular Material 21, SCSS
- **AI & Vector Search:** Google Gemini API (`gemini-3.5-flash`) + Gemini Embeddings (`gemini-embedding-001`) with cosine-similarity retrieval
- **Backend & Hosting:** Firebase 13 (Firebase Hosting + Cloud Firestore with read-only security rules for `resume_chunks`)

## Key Features

- **Structured Resume & PDF Download:** Driven by `src/resume-abbrev.json`, paired with a downloadable PDF in `src/assets/Joseph Beyer Resume.pdf`.
- **Grounded Resume Q&A Chatbot:** Embeds user questions, retrieves the most relevant chunks from Firestore, and generates concise answers grounded strictly in resume data.
- **Security & SEO:** Read-only Firestore rules (`firestore.rules`), HTTP security headers (`firebase.json`), dev-only migration route guard, Open Graph/Twitter tags, and Schema.org JSON-LD metadata.

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create local environment configuration:**
   Copy `src/environments/environment.example.ts` to `src/environments/environment.ts` and fill in your Firebase project settings and Gemini API key (`environment.ts` is gitignored so keys stay local).

3. **Run the development server:**
   ```bash
   npm start
   ```
   Open [http://localhost:4200](http://localhost:4200).

## Build & Deploy

```bash
# Production build
npm run build

# Deploy Hosting and Firestore rules to Firebase
firebase deploy
```
