export interface ResolvedAudioTrack {
  id: string; title: string; subtitle?: string | null; url: string; artwork?: string;
}
export interface PlayerSnapshot {
  currentTrackId: string | null; isPlaying: boolean; isLoading: boolean; error: string | null; volume: number;
}
interface PlaybackBridge {
  started: (track: ResolvedAudioTrack) => void;
  paused: () => void;
  stopped: () => void;
}

/** The native ended event advances the queue without a React render or timer. */
export class PersistentAudioPlayer {
  private tracks: ResolvedAudioTrack[] = [];
  private index = -1;
  private active = false;
  private generation = 0;
  private snapshot: PlayerSnapshot = { currentTrackId: null, isPlaying: false, isLoading: false, error: null, volume: 70 };
  private listeners = new Set<() => void>();
  constructor(private audio: HTMLAudioElement, private bridge: PlaybackBridge) {
    audio.addEventListener('playing', () => {
      if (!this.active) return;
      this.update({ isPlaying: true, isLoading: false, error: null });
      this.bridge.started(this.tracks[this.index]);
    });
    audio.addEventListener('pause', () => {
      if (!this.active) return;
      this.update({ isPlaying: false, isLoading: false });
      this.bridge.paused();
    });
    audio.addEventListener('waiting', () => { if (this.active) this.update({ isLoading: true }); });
    audio.addEventListener('error', () => { if (this.active) this.fail(); });
    audio.addEventListener('ended', () => { if (this.active) void this.next(); });
  }
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  getSnapshot = () => this.snapshot;
  private update(patch: Partial<PlayerSnapshot>) {
    this.snapshot = { ...this.snapshot, ...patch };
    this.listeners.forEach((listener) => listener());
  }
  private fail() {
    this.update({ isPlaying: false, isLoading: false, error: 'Não foi possível tocar o áudio. Toque em Play para tentar novamente.' });
    this.bridge.paused();
  }
  public setQueue(tracks: ResolvedAudioTrack[], id: string): Promise<void> {
    this.tracks = [...tracks];
    this.index = this.tracks.findIndex((track) => track.id === id);
    return this.startCurrent();
  }
  private async startCurrent(): Promise<void> {
    const track = this.tracks[this.index];
    if (!track) return;
    const generation = ++this.generation;
    this.active = true;
    this.audio.loop = false;
    this.update({ currentTrackId: track.id, isPlaying: false, isLoading: true, error: null });
    if (this.audio.src !== track.url) { this.audio.src = track.url; this.audio.load(); }
    this.audio.volume = this.snapshot.volume / 100;
    try {
      await this.audio.play();
      if (generation !== this.generation) return;
      this.update({ isPlaying: true, isLoading: false });
      this.bridge.started(track);
    } catch { if (generation === this.generation) this.fail(); }
  }
  public next = (): Promise<void> => {
    if (!this.tracks.length) return Promise.resolve();
    this.index = (this.index + 1) % this.tracks.length;
    this.audio.currentTime = 0;
    return this.startCurrent();
  };
  public previous = (): Promise<void> => {
    if (!this.tracks.length) return Promise.resolve();
    this.index = (this.index - 1 + this.tracks.length) % this.tracks.length;
    this.audio.currentTime = 0;
    return this.startCurrent();
  };
  public pause = () => { ++this.generation; this.audio.pause(); this.update({ isPlaying: false, isLoading: false }); this.bridge.paused(); };
  public resume = () => this.startCurrent();
  public stop = () => {
    ++this.generation;
    this.active = false;
    this.audio.pause();
    this.audio.currentTime = 0;
    this.index = -1;
    this.tracks = [];
    this.update({ currentTrackId: null, isPlaying: false, isLoading: false, error: null });
    this.bridge.stopped();
  };
  public setVolume = (value: number) => {
    const volume = Math.max(0, Math.min(100, value));
    this.audio.volume = volume / 100;
    this.update({ volume });
  };
}
