import { Injectable } from '@angular/core';
import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Track } from '../models/track.model';

interface MusicDB extends DBSchema {
    tracks: {
        key: string;
        value: Track;
    };
    files: {
        key: string;
        value: Blob;
    };
}

@Injectable({
    providedIn: 'root'
})
export class StorageService {
    private dbPromise: Promise<IDBPDatabase<MusicDB>>;

    constructor() {
        this.dbPromise = openDB<MusicDB>('music-stream-db', 1, {
            upgrade(db) {
                if (!db.objectStoreNames.contains('tracks')) {
                    db.createObjectStore('tracks', { keyPath: 'id' });
                }
                if (!db.objectStoreNames.contains('files')) {
                    db.createObjectStore('files');
                }
            },
        });
    }

    async addTrack(track: Track, file: Blob): Promise<void> {
        const db = await this.dbPromise;
        const tx = db.transaction(['tracks', 'files'], 'readwrite');
        await Promise.all([
            tx.objectStore('tracks').add(track),
            tx.objectStore('files').add(file, track.blobId),
            tx.done
        ]);
    }

    async getAllTracks(): Promise<Track[]> {
        const db = await this.dbPromise;
        return db.getAll('tracks');
    }

    async getTrack(id: string): Promise<Track | undefined> {
        const db = await this.dbPromise;
        return db.get('tracks', id);
    }

    async getAudioFile(blobId: string): Promise<Blob | undefined> {
        const db = await this.dbPromise;
        return db.get('files', blobId);
    }

    async updateTrack(track: Track): Promise<void> {
        const db = await this.dbPromise;
        await db.put('tracks', track);
    }

    async deleteTrack(id: string): Promise<void> {
        const db = await this.dbPromise;
        const track = await db.get('tracks', id);
        if (track) {
            const tx = db.transaction(['tracks', 'files'], 'readwrite');
            await Promise.all([
                tx.objectStore('tracks').delete(id),
                tx.objectStore('files').delete(track.blobId),
                tx.done
            ]);
        }
    }
}
