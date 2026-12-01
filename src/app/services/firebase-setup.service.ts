import { Injectable } from '@angular/core';
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class FirebaseSetupService {
    private app: any;
    private db: any;

    constructor() {
        this.initializeFirebase();
    }

    private initializeFirebase() {
        try {
            // Check if Firebase is already initialized
            const apps = getApps();
            if (apps.length === 0) {
                // Initialize Firebase
                this.app = initializeApp(environment.firebase);
                console.log('✅ Firebase initialized successfully');
            } else {
                this.app = apps[0];
                console.log('✅ Firebase already initialized');
            }

            // Initialize Firestore
            this.db = getFirestore(this.app);
            console.log('✅ Firestore initialized successfully');

            // Connect to emulator in development if needed
            if (!environment.production && environment.firebase.useEmulator) {
                try {
                    connectFirestoreEmulator(this.db, 'localhost', 8080);
                    console.log('✅ Connected to Firestore emulator');
                } catch (error) {
                    console.log('ℹ️ Firestore emulator not available, using production');
                }
            }

        } catch (error) {
            console.error('❌ Firebase initialization failed:', error);
            throw error;
        }
    }

    getFirestore() {
        return this.db;
    }

    getApp() {
        return this.app;
    }

    /**
     * Test Firebase connection
     */
    async testConnection(): Promise<boolean> {
        try {
            const { collection, getDocs } = await import('firebase/firestore');
            const testCollection = collection(this.db, 'test');
            await getDocs(testCollection);
            console.log('✅ Firebase connection test successful');
            return true;
        } catch (error) {
            console.error('❌ Firebase connection test failed:', error);
            return false;
        }
    }

    /**
     * Get Firebase configuration status
     */
    getConfigurationStatus() {
        const config = environment.firebase;
        const status = {
            hasApiKey: !!config.apiKey && config.apiKey !== 'your-firebase-api-key',
            hasProjectId: !!config.projectId && config.projectId !== 'your-project-id',
            hasAuthDomain: !!config.authDomain && config.authDomain !== 'your-project.firebaseapp.com',
            hasStorageBucket: !!config.storageBucket && config.storageBucket !== 'your-project.appspot.com',
            hasMessagingSenderId: !!config.messagingSenderId && config.messagingSenderId !== '123456789',
            hasAppId: !!config.appId && config.appId !== 'your-app-id'
        };

        const allConfigured = Object.values(status).every(Boolean);

        return {
            ...status,
            allConfigured,
            config
        };
    }
}
