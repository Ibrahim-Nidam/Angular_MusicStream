import { Component, computed, inject, effect, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AudioPlayerService } from '../../services/audio-player.service';
import { TrackService } from '../../services/track.service';
import { FormatTimePipe } from '../../../shared/pipes/format-time.pipe';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../services/storage.service';

@Component({
    selector: 'app-player-bar',
    standalone: true,
    imports: [CommonModule, FormatTimePipe, FormsModule],
    templateUrl: './player-bar.component.html',
})
export class PlayerBarComponent implements OnInit {
    player = inject(AudioPlayerService);
    trackService = inject(TrackService);
    storage = inject(StorageService);

    progress = computed(() => {
        const dur = this.player.duration();
        if (!dur) return 0;
        return (this.player.currentTime() / dur) * 100;
    });

    constructor() {
        // Persist state when track or time changes
        effect(() => {
            const track = this.player.currentTrack();
            if (track) {
                localStorage.setItem('music_stream_track_id', track.id);
            }
        });

        effect(() => {
            const time = this.player.currentTime();
            if (time > 0) { // Avoid saving 0 on init
                localStorage.setItem('music_stream_time', time.toString());
            }
        });
    }

    async ngOnInit() {
        // Restore state
        const lastTrackId = localStorage.getItem('music_stream_track_id');
        const lastTime = parseFloat(localStorage.getItem('music_stream_time') || '0');

        if (lastTrackId) {
            const track = await this.storage.getTrack(lastTrackId);
            if (track) {
                const blob = await this.storage.getAudioFile(track.blobId);
                if (blob) {
                    const url = URL.createObjectURL(blob);
                    this.player.playTrack(track, url);
                    this.player.pause();
                    this.player.seek(lastTime);
                }
            }
        }
    }

    onSeek(event: Event) {
        const input = event.target as HTMLInputElement;
        const value = Number(input.value);
        const time = (value / 100) * this.player.duration();
        this.player.seek(time);
    }

    onVolumeChange(event: Event) {
        const input = event.target as HTMLInputElement;
        this.player.setVolume(Number(input.value));
    }

    private async playTrackByIndex(index: number) {
        const tracks = this.trackService.tracks();
        if (tracks.length === 0) return;

        // Wrap around
        const newIndex = (index + tracks.length) % tracks.length;
        const track = tracks[newIndex];

        const blob = await this.storage.getAudioFile(track.blobId);
        if (blob) {
            const url = URL.createObjectURL(blob);
            this.player.playTrack(track, url);
        }
    }

    playNext() {
        const current = this.player.currentTrack();
        const tracks = this.trackService.tracks();
        if (!current || tracks.length === 0) return;

        const currentIndex = tracks.findIndex(t => t.id === current.id);
        const nextIndex = currentIndex + 1;

        this.playTrackByIndex(nextIndex);
    }

    playPrev() {
        const current = this.player.currentTrack();
        const tracks = this.trackService.tracks();
        if (!current || tracks.length === 0) return;

        // If played more than 3 seconds, restart track? Standard behavior.
        if (this.player.currentTime() > 3) {
            this.player.seek(0);
            return;
        }

        const currentIndex = tracks.findIndex(t => t.id === current.id);
        const prevIndex = currentIndex - 1;

        this.playTrackByIndex(prevIndex);
    }
}
