export interface Track {
    id: string;
    title: string;
    artist: string;
    description?: string;
    addedDate: Date;
    duration: number;
    genre: string;
    blobId: string;
    mimeType: string;
}
