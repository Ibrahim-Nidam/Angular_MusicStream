import { Injectable, signal, effect, computed } from '@angular/core';

export type PlayerState = 'playing' | 'paused' | 'buffering' | 'stopped';

@Injectable({
    providedIn: 'root'
})
export class AudioPlayerService {
    private audio = new Audio();

    // State Signals
    readonly state = signal<PlayerState>('stopped');

    // Computed for backward compatibility and ease of use
    readonly isPlaying = computed(() => this.state() === 'playing' || this.state() === 'buffering');

    readonly duration = signal(0);
    readonly currentTime = signal(0);
    readonly volume = signal(1);
    readonly isMuted = signal(false);
    readonly error = signal<string | null>(null);
    readonly currentTrack = signal<any | null>(null);

    // Playback Modes
    readonly repeatMode = signal<'off' | 'all' | 'one'>('off');
    // Shuffle Removed

    constructor() {
        this.initAudioEvents();

        effect(() => {
            this.audio.volume = this.volume();
            this.audio.muted = this.isMuted();
        });
    }

    private initAudioEvents() {
        this.audio.addEventListener('play', () => this.state.set('playing'));
        this.audio.addEventListener('playing', () => this.state.set('playing'));
        this.audio.addEventListener('pause', () => {
            if (this.state() !== 'stopped') {
                this.state.set('paused');
            }
        });
        this.audio.addEventListener('waiting', () => this.state.set('buffering'));
        this.audio.addEventListener('timeupdate', () => this.currentTime.set(this.audio.currentTime));
        this.audio.addEventListener('loadedmetadata', () => this.duration.set(this.audio.duration));
        this.audio.addEventListener('volumechange', () => {
            this.volume.set(this.audio.volume);
            this.isMuted.set(this.audio.muted);
        });
        this.audio.addEventListener('ended', () => {
            if (this.repeatMode() === 'one') {
                this.play();
            } else {
                this.state.set('paused');
            }
        });
        this.audio.addEventListener('error', (e) => {
            console.error('Audio Error', e);
            this.error.set('Error playing audio file');
            this.state.set('stopped');
        });
    }

    async play() {
        try {
            await this.audio.play();
            this.error.set(null);
        } catch (err) {
            console.error('Play failed', err);
        }
    }

    playTrack(track: any, url: string) {
        this.currentTrack.set(track);
        this.setSource(url);
    }

    pause() {
        this.audio.pause();
    }

    togglePlay() {
        if (this.state() === 'playing' || this.state() === 'buffering') {
            this.pause();
        } else {
            this.play();
        }
    }

    stop() {
        this.pause();
        this.audio.currentTime = 0;
        this.state.set('stopped');
    }

    seek(seconds: number) {
        this.audio.currentTime = seconds;
    }

    setVolume(vol: number) {
        this.volume.set(Math.max(0, Math.min(1, vol)));
    }

    toggleMute() {
        this.isMuted.update(m => !m);
    }

    setSource(url: string) {
        this.audio.src = url;
        this.audio.load();
        this.play();
    }

    toggleRepeat() {
        const modes: ('off' | 'all' | 'one')[] = ['off', 'all', 'one'];
        const current = this.repeatMode();
        const next = modes[(modes.indexOf(current) + 1) % modes.length];
        this.repeatMode.set(next);
    }
}
