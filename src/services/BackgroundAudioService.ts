import { Capacitor } from '@capacitor/core';
import { MediaSession } from '@capgo/capacitor-media-session';

interface AudioMetadata { title?: string; artist?: string; artwork?: string }
interface AudioState extends AudioMetadata {
  isPlaying: boolean; currentVideoId: string | null; volume: number;
  source: 'native' | 'youtube' | null;
}
interface AudioControlHandlers {
  play?: () => void; pause?: () => void; stop?: () => void;
  nexttrack?: () => void; previoustrack?: () => void;
}

/** Media controls report real player events; they never force playback on timers. */
class BackgroundAudioService {
  private state: AudioState = { isPlaying: false, currentVideoId: null, volume: 70, source: null };
  private handlers: AudioControlHandlers = {};
  private audio: HTMLAudioElement | null = null;
  private companionUrl: string | null = null;

  public getAudioElement(): HTMLAudioElement {
    if (this.audio) return this.audio;
    const audio = document.createElement('audio');
    audio.id = 'mamae-zen-native-audio';
    audio.preload = 'auto';
    audio.setAttribute('playsinline', '');
    audio.hidden = true;
    document.body.appendChild(audio);
    this.audio = audio;
    return audio;
  }

  private setPlaybackState(value: MediaSessionPlaybackState): void {
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = value;
    if (Capacitor.isNativePlatform()) {
      void MediaSession.setPlaybackState({ playbackState: value }).catch(() => undefined);
    }
  }

  public setControlHandlers(handlers: AudioControlHandlers): void {
    this.handlers = handlers;
    const actions = ['play', 'pause', 'stop', 'nexttrack', 'previoustrack'] as const;
    for (const action of actions) {
      const handler = handlers[action] ? () => this.handlers[action]?.() : null;
      if ('mediaSession' in navigator) {
        try { navigator.mediaSession.setActionHandler(action, handler); } catch { /* optional action */ }
      }
      if (Capacitor.isNativePlatform()) {
        void MediaSession.setActionHandler({ action }, handler || (() => undefined)).catch(() => undefined);
      }
    }
    // These are not track-selection controls. Remove old misleading handlers.
    if ('mediaSession' in navigator) {
      for (const action of ['seekbackward', 'seekforward'] as const) {
        try { navigator.mediaSession.setActionHandler(action, null); } catch { /* optional */ }
      }
    }
  }

  /** Publish controls during the user gesture without claiming the video is playing. */
  public prepareAudio(id: string, metadata?: AudioMetadata, source: 'native' | 'youtube' = 'youtube'): void {
    this.state = { ...this.state, title: metadata?.title, artist: metadata?.artist, artwork: metadata?.artwork, currentVideoId: id, source, isPlaying: false };
    const artwork = metadata?.artwork ? [{ src: metadata.artwork }] : [];
    const values = { title: metadata?.title || 'Mamãe Zen', artist: metadata?.artist || 'Mamãe Zen', album: 'Mamãe Zen', artwork };
    if ('mediaSession' in navigator && typeof MediaMetadata !== 'undefined') {
      navigator.mediaSession.metadata = new MediaMetadata(values);
    }
    if (Capacitor.isNativePlatform()) void MediaSession.setMetadata(values).catch(() => undefined);
    this.setPlaybackState('paused');
  }

  public startAudio(id: string, metadata?: AudioMetadata, source: 'native' | 'youtube' = 'youtube'): void {
    this.prepareAudio(id, metadata, source);
    this.state.isPlaying = true;
    this.setPlaybackState('playing');
  }

  /** Best effort only: a silent media element cannot unlock a suspended YouTube iframe. */
  public prepareYouTubeCompanion(): void {
    if (this.state.source === 'native') this.handlers.stop?.();
    const audio = this.getAudioElement();
    if (!this.companionUrl) {
      // One second of PCM silence, generated locally; no external tracking or download.
      const bytes = new Uint8Array(44 + 8000 * 2);
      const view = new DataView(bytes.buffer);
      const text = (offset: number, value: string) => [...value].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
      text(0, 'RIFF'); view.setUint32(4, bytes.length - 8, true); text(8, 'WAVE');
      text(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true);
      view.setUint16(22, 1, true); view.setUint32(24, 8000, true); view.setUint32(28, 16000, true);
      view.setUint16(32, 2, true); view.setUint16(34, 16, true); text(36, 'data'); view.setUint32(40, 16000, true);
      this.companionUrl = URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
    }
    if (audio.src !== this.companionUrl) audio.src = this.companionUrl;
    audio.loop = true;
    audio.volume = 1;
    void audio.play().catch(() => undefined);
  }

  public pauseAudio(): void {
    this.state.isPlaying = false;
    if (this.state.source === 'youtube') this.audio?.pause();
    this.setPlaybackState('paused');
  }
  public resumeAudio(): void {
    if (!this.state.currentVideoId) return;
    this.state.isPlaying = true;
    if (this.state.source === 'youtube' && this.audio?.paused) void this.audio.play().catch(() => undefined);
    this.setPlaybackState('playing');
  }
  public stopCurrentPlayer(): void { this.handlers.stop?.(); this.stopAudio(); }
  public stopAudio(): void {
    this.audio?.pause();
    this.state = { ...this.state, isPlaying: false, currentVideoId: null, source: null };
    this.setPlaybackState('none');
  }
  public setVolume(volume: number): void { this.state.volume = Math.max(0, Math.min(100, volume)); }
  public getState(): AudioState { return { ...this.state }; }
  public isPlaying(): boolean { return this.state.isPlaying; }
  public isNativePlatform(): boolean { return Capacitor.isNativePlatform(); }
  public getPlatform(): string { return Capacitor.getPlatform(); }
}
export const backgroundAudioService = new BackgroundAudioService();
export default BackgroundAudioService;
