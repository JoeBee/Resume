import { isDevMode } from '@angular/core';
import { Routes } from '@angular/router';
import { Resume } from './resume/resume';
import { Contact } from './contact/contact';

export const routes: Routes = [
    { path: '', component: Resume },
    { path: 'contact', component: Contact },
    {
        path: 'migrate-embeddings',
        canMatch: [() => isDevMode()],
        loadComponent: () =>
            import('./embedding-migration/embedding-migration').then(
                (m) => m.EmbeddingMigrationComponent
            )
    },
    { path: '**', redirectTo: '' }
];
