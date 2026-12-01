import { Injectable } from '@angular/core';
import { collection, addDoc, query, where, getDocs, orderBy, limit, updateDoc, doc } from 'firebase/firestore';
import { environment } from '../../environments/environment';
import { DataPreparationService } from './data-preparation.service';
import { FirebaseSetupService } from './firebase-setup.service';

export interface ResumeChunk {
    id: string;
    content: string;
    metadata: {
        section: string;
        category?: string;
        type: string;
        relevance_score?: number;
        keywords?: string[];
    };
    embedding?: number[];
}

@Injectable({
    providedIn: 'root'
})
export class VectorSearchService {
    private readonly API_KEY = environment.geminiApiKey;
    // Using v1beta endpoint for gemini-embedding-001 model
    // Endpoint: https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent
    private readonly EMBEDDING_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent';
    private readonly COLLECTION_NAME = 'resume_chunks';

    constructor(
        private dataPreparationService: DataPreparationService,
        private firebaseSetupService: FirebaseSetupService
    ) { }

    /**
     * Generate embedding for text using Gemini's embedding model (gemini-embedding-001)
     */
    async generateEmbedding(text: string): Promise<number[]> {
        try {
            const response = await fetch(this.EMBEDDING_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-goog-api-key': this.API_KEY
                },
                body: JSON.stringify({
                    content: { parts: [{ text }] }
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            return data.embedding.values;
        } catch (error) {
            console.error('Error generating embedding:', error);
            throw error;
        }
    }

    /**
     * Store resume chunks with embeddings in Firestore
     */
    async storeResumeChunks(chunks: ResumeChunk[]): Promise<void> {
        try {
            const db = this.firebaseSetupService.getFirestore();
            const chunksCollection = collection(db, this.COLLECTION_NAME);

            for (const chunk of chunks) {
                // Generate embedding for the chunk
                const embedding = await this.generateEmbedding(chunk.content);

                // Store chunk with embedding
                await addDoc(chunksCollection, {
                    id: chunk.id,
                    content: chunk.content,
                    metadata: chunk.metadata,
                    embedding: embedding,
                    created_at: new Date()
                });
            }

            console.log(`Successfully stored ${chunks.length} resume chunks`);
        } catch (error) {
            console.error('Error storing resume chunks:', error);
            throw error;
        }
    }

    /**
     * Search for similar content using vector similarity
     */
    async searchSimilar(query: string, limitCount: number = 5): Promise<ResumeChunk[]> {
        try {
            // Generate embedding for the query
            const queryEmbedding = await this.generateEmbedding(query);

            // Get all chunks from Firestore
            const db = this.firebaseSetupService.getFirestore();
            const chunksCollection = collection(db, this.COLLECTION_NAME);
            const chunksSnapshot = await getDocs(chunksCollection);

            const chunks: ResumeChunk[] = [];
            chunksSnapshot.forEach(doc => {
                const data = doc.data();
                chunks.push({
                    id: data['id'],
                    content: data['content'],
                    metadata: data['metadata'],
                    embedding: data['embedding']
                });
            });

            // Calculate cosine similarity for each chunk
            const similarities = chunks.map(chunk => ({
                chunk,
                similarity: this.cosineSimilarity(queryEmbedding, chunk.embedding!)
            }));

            // Sort by similarity and return top results
            return similarities
                .sort((a, b) => b.similarity - a.similarity)
                .slice(0, limitCount)
                .map(item => item.chunk);
        } catch (error) {
            console.error('Error searching similar content:', error);
            throw error;
        }
    }

    /**
     * Calculate cosine similarity between two vectors
     */
    private cosineSimilarity(vecA: number[], vecB: number[]): number {
        if (vecA.length !== vecB.length) {
            throw new Error('Vectors must have the same length');
        }

        let dotProduct = 0;
        let normA = 0;
        let normB = 0;

        for (let i = 0; i < vecA.length; i++) {
            dotProduct += vecA[i] * vecB[i];
            normA += vecA[i] * vecA[i];
            normB += vecB[i] * vecB[i];
        }

        normA = Math.sqrt(normA);
        normB = Math.sqrt(normB);

        if (normA === 0 || normB === 0) {
            return 0;
        }

        return dotProduct / (normA * normB);
    }

    /**
     * Prepare resume data into searchable chunks using the data preparation service
     */
    prepareResumeChunks(resumeData: any): ResumeChunk[] {
        return this.dataPreparationService.prepareResumeChunks(resumeData);
    }

    /**
     * Initialize the vector database with resume data
     */
    async initializeVectorDatabase(resumeData: any): Promise<void> {
        try {
            console.log('Initializing vector database...');
            const chunks = this.prepareResumeChunks(resumeData);
            await this.storeResumeChunks(chunks);
            console.log('Vector database initialized successfully');
        } catch (error) {
            console.error('Error initializing vector database:', error);
            throw error;
        }
    }

    /**
     * Migrate all existing Firestore documents to use the new embedding model
     * This method re-embeds all chunks with gemini-embedding-001
     */
    async migrateToNewEmbeddingModel(): Promise<void> {
        try {
            console.log('🔄 Starting migration to gemini-embedding-001...');
            const db = this.firebaseSetupService.getFirestore();
            const chunksCollection = collection(db, this.COLLECTION_NAME);
            const chunksSnapshot = await getDocs(chunksCollection);

            if (chunksSnapshot.empty) {
                console.log('⚠️  No documents found in Firestore. Nothing to migrate.');
                return;
            }

            const totalDocs = chunksSnapshot.size;
            console.log(`📊 Found ${totalDocs} documents to migrate`);

            let processed = 0;
            let errors = 0;

            for (const docSnapshot of chunksSnapshot.docs) {
                try {
                    const data = docSnapshot.data();
                    const content = data['content'];

                    if (!content) {
                        console.warn(`⚠️  Document ${docSnapshot.id} has no content, skipping...`);
                        continue;
                    }

                    // Generate new embedding with the updated model
                    console.log(`🔄 Re-embedding document ${processed + 1}/${totalDocs} (ID: ${docSnapshot.id})...`);
                    const newEmbedding = await this.generateEmbedding(content);

                    // Update the document with new embedding
                    const docRef = doc(db, this.COLLECTION_NAME, docSnapshot.id);
                    await updateDoc(docRef, {
                        embedding: newEmbedding,
                        migrated_at: new Date(),
                        embedding_model: 'gemini-embedding-001'
                    });

                    processed++;
                    
                    // Small delay to avoid rate limiting
                    await new Promise(resolve => setTimeout(resolve, 100));
                } catch (error) {
                    errors++;
                    console.error(`❌ Error migrating document ${docSnapshot.id}:`, error);
                }
            }

            console.log(`✅ Migration complete!`);
            console.log(`   - Processed: ${processed}/${totalDocs}`);
            console.log(`   - Errors: ${errors}`);
            
            if (errors > 0) {
                throw new Error(`Migration completed with ${errors} error(s)`);
            }
        } catch (error) {
            console.error('❌ Error during migration:', error);
            throw error;
        }
    }
}
