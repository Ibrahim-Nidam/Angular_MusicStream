# MusicStream 🎵

**MusicStream** is a modern, lightweight, locally-hosted music player built with **Angular 17**. It allows you to organize and listen to your local music collection directly in the browser, with data persistence and a premium user interface.

## 🚀 Features

-   **Local Music Library**: Upload and manage your local audio files (MP3, WAV, OGG).
-   **Persistent Storage**: All tracks and audio files are stored locally in your browser using **IndexedDB**. Your library survives page reloads and browser restarts.
-   **Smart Player**:
    -   Global player bar with Play/Pause, Next/Previous, and Seeking.
    -   **Playback Persistence**: Remembers your last played track and exact timestamp.
    -   Auto-calculation of track duration.
-   **Search & Filter**: Real-time filtering of your library by title or artist.
-   **Modern UI**: Fully responsive design styled with **Tailwind CSS**.

## 🛠️ Technical Architecture

MusicStream leverages the latest features of the Angular ecosystem:

-   **Angular 17**: Built with **Standalone Components** (no NgModules).
-   **Signals**: Used for granular state management (e.g., player state, form inputs, search queries) to ensure high performance and reactive UI updates.
-   **RxJS**: Used where event streams are necessary, complementing Signals.
-   **IndexedDB**: Uses the `idb` library to interact with the browser's IndexedDB.
    -   **`tracks` store**: Saves metadata (Title, Artist, Genre, etc.).
    -   **`files` store**: Saves the actual binary `Blob` audio data, keeping the main thread free.
-   **Tailwind CSS**: Utility-first CSS framework for rapid and consistent styling.

### Core Services
-   **`AudioPlayerService`**: Wraps the HTML5 `Audio` API. Exposes playback state (`isPlaying`, `currentTime`, `currentTrack`) via **Signals**.
-   **`StorageService`**: Handles all asynchronous valid/invalid `Blob` and metadata operations with IndexedDB.
-   **`TrackService`**: Manages the CRUD operations for tracks and exposes the reactive list of tracks to the UI.

## 📦 Installation & Setup

Follow these steps to run the project locally:

1.  **Clone the Repository**
    ```bash
    git clone https://github.com/Ibrahim-Nidam/Angular_MusicStream.git
    cd Angular_MusicStream
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Run Development Server**
    ```bash
    npm start
    ```

4.  **Open in Browser**
    Navigate to `http://localhost:4200`. The app will automatically reload if you change any source files.

## 📖 Usage

1.  **Add a Track**: Click the "Add Track" button. Upload an audio file (max 10MB) and fill in the details.
2.  **Play Music**: Click the Play icon on any track in the library.
3.  **Control**: Use the player bar at the bottom to pause, skip, or change volume.
4.  **Persistence**: Try reloading the page! The player will remember exactly where you left off.

## 🏗️ Build

To build the project for production:

```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

---
*Built with ❤️ using Angular 17*
