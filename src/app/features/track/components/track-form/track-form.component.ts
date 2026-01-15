import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { TrackService } from '../../../../core/services/track.service';
import { Track } from '../../../../core/models/track.model';

@Component({
    selector: 'app-track-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule],
    templateUrl: './track-form.component.html',
})
export class TrackFormComponent implements OnInit {
    private fb = inject(FormBuilder);
    private trackService = inject(TrackService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);

    form = this.fb.group({
        title: ['', [Validators.required, Validators.maxLength(50)]],
        artist: ['', Validators.required],
        description: ['', [Validators.maxLength(200)]],
        genre: ['Pop', Validators.required],
    });

    selectedFile = signal<File | null>(null);
    duration = signal<number>(0);
    isSubmitting = signal(false);
    fileError = signal<string | null>(null);
    editMode = signal(false);
    currentTrackId: string | null = null;
    existingBlobId: string | null = null;

    async ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.editMode.set(true);
            this.currentTrackId = id;
            const track = this.trackService.getTrackById(id);
            if (track) {
                this.form.patchValue({
                    title: track.title,
                    artist: track.artist,
                    description: track.description,
                    genre: track.genre
                });
                this.existingBlobId = track.blobId;
                this.duration.set(track.duration);
            } else {
                // Handle case where track isn't loaded yet or doesn't exist
                this.router.navigate(['/']);
            }
        }
    }

    onFileSelected(event: Event) {
        const input = event.target as HTMLInputElement;
        if (input.files && input.files.length > 0) {
            const file = input.files[0];

            if (file.size > 10 * 1024 * 1024) {
                this.fileError.set('File size exceeds 10MB limit');
                this.selectedFile.set(null);
                return;
            }

            if (!file.type.startsWith('audio/')) {
                this.fileError.set('Invalid file format. Only audio files allowed.');
                this.selectedFile.set(null);
                return;
            }

            this.fileError.set(null);
            this.selectedFile.set(file);

            const audio = new Audio();
            audio.src = URL.createObjectURL(file);
            audio.onloadedmetadata = () => {
                this.duration.set(audio.duration);
                URL.revokeObjectURL(audio.src);
            };
        }
    }

    async onSubmit() {
        if (this.form.invalid) return;
        // In edit mode, file is optional. In add mode, file is required.
        if (!this.editMode() && !this.selectedFile()) return;

        this.isSubmitting.set(true);
        try {
            const formVal = this.form.value;

            if (this.editMode() && this.currentTrackId) {
                // Update
                const updatedTrack: Track = {
                    id: this.currentTrackId,
                    title: formVal.title!,
                    artist: formVal.artist!,
                    description: formVal.description || '',
                    genre: formVal.genre!,
                    blobId: this.existingBlobId!,
                    addedDate: new Date(),
                    duration: this.duration(),
                    mimeType: this.selectedFile()?.type || 'audio/mp3' // Fallback
                };

                if (this.selectedFile()) {
                    updatedTrack.blobId = crypto.randomUUID();
                    updatedTrack.mimeType = this.selectedFile()!.type;
                    await this.trackService.addTrack(updatedTrack, this.selectedFile()!);
                    await this.trackService.deleteTrack(this.currentTrackId);
                    await this.trackService.addTrack(updatedTrack, this.selectedFile()!);
                } else {
                    // Metadata only update
                    // I need to get the full original track to keep immutables.
                    const original = this.trackService.getTrackById(this.currentTrackId);
                    if (original) {
                        updatedTrack.addedDate = original.addedDate;
                        updatedTrack.mimeType = original.mimeType;
                        updatedTrack.blobId = original.blobId;
                        await this.trackService.deleteTrack(this.currentTrackId);
                        await this.trackService.addTrack(updatedTrack, this.selectedFile()!);
                    }
                }
            } else {
                // CREATE
                const newTrack: Track = {
                    id: crypto.randomUUID(),
                    title: formVal.title!,
                    artist: formVal.artist!,
                    description: formVal.description || '',
                    genre: formVal.genre!,
                    blobId: crypto.randomUUID(),
                    addedDate: new Date(),
                    duration: this.duration(),
                    mimeType: this.selectedFile()!.type
                };
                await this.trackService.addTrack(newTrack, this.selectedFile()!);
            }
            this.router.navigate(['/']);
        } catch (e) {
            console.error(e);
        } finally {
            this.isSubmitting.set(false);
        }
    }
}
