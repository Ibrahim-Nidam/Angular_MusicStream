import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TrackService } from '../../../../core/services/track.service';
import { AudioPlayerService } from '../../../../core/services/audio-player.service';
import { FormatTimePipe } from '../../../../shared/pipes/format-time.pipe';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
    selector: 'app-track-list',
    standalone: true,
    imports: [CommonModule, RouterModule, ReactiveFormsModule, FormatTimePipe],
    templateUrl: './track-list.component.html',
})
export class TrackListComponent {
    trackService = inject(TrackService);
    playerService = inject(AudioPlayerService);
    storageService = inject(StorageService);
    router = inject(Router);

    searchControl = new FormControl('');
    searchSignal = toSignal(this.searchControl.valueChanges.pipe(
        debounceTime(300),
        distinctUntilChanged()
    ), { initialValue: '' });

    filteredTracks = computed(() => {
        const term = this.searchSignal()?.toLowerCase() || '';
        const tracks = this.trackService.tracks();
        if (!term) return tracks;
        return tracks.filter(t =>
            t.title.toLowerCase().includes(term) ||
            t.artist.toLowerCase().includes(term)
        );
    });

    playTrack(track: any) {
        this.playerService.stop();
        this.loadAndPlay(track);
    }

    async loadAndPlay(track: any) {
        const blob = await this.storageService.getAudioFile(track.blobId);
        if (blob) {
            const url = URL.createObjectURL(blob);
            this.playerService.playTrack(track, url);
        }
    }
}
import { StorageService } from '../../../../core/services/storage.service';
