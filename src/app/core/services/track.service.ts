import { Injectable, inject, signal } from '@angular/core';
import { Track } from '../models/track.model';
import { StorageService } from './storage.service';

@Injectable({
    providedIn: 'root'
})
export class TrackService {
    private storage = inject(StorageService);

    readonly tracks = signal<Track[]>([]);
    readonly loading = signal(false);
    readonly error = signal<string | null>(null);

    constructor() {
        this.loadTracks();
    }

    async loadTracks() {
        this.loading.set(true);
        try {
            const tracks = await this.storage.getAllTracks();
            // Sort by date added desc by default
            tracks.sort((a, b) => new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime());
            this.tracks.set(tracks);
            this.error.set(null);
        } catch (e) {
            console.error('Failed to load tracks', e);
            this.error.set('Failed to load tracks from storage');
        } finally {
            this.loading.set(false);
        }
    }

    async addTrack(track: Track, file: Blob) {
        this.loading.set(true);
        try {
            await this.storage.addTrack(track, file);
            await this.loadTracks(); // Refresh list
            this.error.set(null);
        } catch (e) {
            console.error('Failed to add track', e);
            this.error.set('Failed to save track');
            throw e; // Re-throw for component to handle
        } finally {
            this.loading.set(false);
        }
    }

    async deleteTrack(id: string) {
        try {
            await this.storage.deleteTrack(id);
            // Optimistic update
            this.tracks.update(current => current.filter(t => t.id !== id));
        } catch (e) {
            console.error('Failed to delete track', e);
            // Reload on error to ensure sync
            await this.loadTracks();
        }
    }

    getTrackById(id: string) {
        return this.tracks().find(t => t.id === id);
    }
}
