import { Component, OnInit } from '@angular/core';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { VectorSearchService } from '../services/vector-search.service';

@Component({
  selector: 'app-embedding-migration',
  standalone: true,
  imports: [MatButtonModule, MatCardModule, MatProgressBarModule],
  templateUrl: './embedding-migration.html',
  styleUrl: './embedding-migration.scss'
})
export class EmbeddingMigrationComponent implements OnInit {
  isMigrating = false;
  status: 'success' | 'error' | null = null;
  statusMessage = '';
  progressMessage = '';

  constructor(private vectorSearchService: VectorSearchService) {}

  ngOnInit() {
    console.log('Embedding Migration Component initialized');
  }

  async startMigration() {
    if (this.isMigrating) {
      return;
    }

    if (!confirm('This will re-embed all documents in Firestore. This may take several minutes. Continue?')) {
      return;
    }

    this.isMigrating = true;
    this.status = null;
    this.statusMessage = '';
    this.progressMessage = 'Starting migration...';

    try {
      // Override console.log temporarily to capture progress
      const originalLog = console.log;
      const logs: string[] = [];
      
      console.log = (...args: any[]) => {
        originalLog(...args);
        const message = args.join(' ');
        logs.push(message);
        
        // Update progress message from logs
        if (message.includes('Re-embedding')) {
          this.progressMessage = message;
        } else if (message.includes('Found')) {
          this.progressMessage = message;
        } else if (message.includes('Migration complete')) {
          this.progressMessage = message;
        }
      };

      await this.vectorSearchService.migrateToNewEmbeddingModel();

      // Restore original console.log
      console.log = originalLog;

      this.status = 'success';
      this.statusMessage = '✅ Migration completed successfully! All documents have been re-embedded with gemini-embedding-001.';
      this.progressMessage = '';
    } catch (error: any) {
      this.status = 'error';
      this.statusMessage = `❌ Migration failed: ${error.message || 'Unknown error'}`;
      this.progressMessage = '';
      console.error('Migration error:', error);
    } finally {
      this.isMigrating = false;
    }
  }

  checkStatus() {
    // Simple status check - could be enhanced to check Firestore directly
    this.statusMessage = 'Status check: Check the browser console for detailed information.';
    console.log('Migration status check - use browser console to see current state');
  }
}

