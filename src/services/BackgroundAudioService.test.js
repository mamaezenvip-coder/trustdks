import { test, expect, mock } from 'bun:test';
mock.module('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => false, getPlatform: () => 'web' } }));
mock.module('@capgo/capacitor-media-session', () => ({ MediaSession: {} }));
const actions = {};
const mediaSession = { playbackState: 'none', metadata: null, setActionHandler: (action, handler) => { actions[action] = handler; } };
Object.defineProperty(globalThis, 'navigator', { value: { mediaSession }, configurable: true });
globalThis.MediaMetadata = class { constructor(values) { Object.assign(this, values); } };
class AudioStub { paused = true; playCalls = 0; pause() { this.paused = true; } play() { this.paused = false; this.playCalls++; return Promise.resolve(); } setAttribute() {} }
let created = 0;
globalThis.document = { createElement: () => { created++; return new AudioStub(); }, body: { appendChild() {} } };
const { backgroundAudioService: service } = await import('./BackgroundAudioService');

test('media controls call adjacent track handlers rather than seek or restart', () => {
  let next = 0, previous = 0;
  service.setControlHandlers({ nexttrack: () => next++, previoustrack: () => previous++ });
  actions.nexttrack(); actions.previoustrack();
  expect(next).toBe(1); expect(previous).toBe(1);
  expect(actions.seekforward).toBe(null);
});
test('metadata follows each track and pause reports paused', () => {
  service.startAudio('one', { title: 'Chuva', artist: 'Mamãe Zen', artwork: 'https://example.org/logo.png' }, 'native');
  expect(mediaSession.playbackState).toBe('playing');
  expect(mediaSession.metadata.title).toBe('Chuva');
  service.startAudio('two', { title: 'Ruído suave', artist: 'Mamãe Zen' }, 'native');
  expect(mediaSession.metadata.title).toBe('Ruído suave');
  service.pauseAudio();
  expect(mediaSession.playbackState).toBe('paused');
});
test('YouTube companion reuses one audio element and stops previous local owner', () => {
  let stopped = false;
  service.setControlHandlers({ stop: () => { stopped = true; service.stopAudio(); } });
  const audio = service.getAudioElement();
  service.prepareYouTubeCompanion();
  expect(stopped).toBe(true);
  service.startAudio('video', { title: 'Canção' });
  service.prepareYouTubeCompanion();
  expect(service.getAudioElement()).toBe(audio);
  expect(created).toBe(1);
  expect(audio.loop).toBe(true);
  service.pauseAudio();
  expect(audio.paused).toBe(true);
  expect(service.getState().isPlaying).toBe(false);
});

test('YouTube metadata is available before playback and does not claim playing', () => {
  service.stopAudio();
  service.prepareAudio('searched-one', { title: 'Música pesquisada', artist: 'Artista', artwork: 'https://example.org/cover.jpg' });
  expect(mediaSession.metadata.title).toBe('Música pesquisada');
  expect(mediaSession.metadata.artist).toBe('Artista');
  expect(mediaSession.metadata.artwork[0].src).toBe('https://example.org/cover.jpg');
  expect(service.getState().currentVideoId).toBe('searched-one');
  expect(service.getState().source).toBe('youtube');
  expect(service.getState().isPlaying).toBe(false);
  expect(mediaSession.playbackState).toBe('paused');
  service.startAudio('searched-one', { title: 'Música pesquisada' });
  expect(mediaSession.playbackState).toBe('playing');
  service.prepareAudio('searched-two', { title: 'Próxima música' });
  expect(mediaSession.metadata.title).toBe('Próxima música');
  expect(mediaSession.metadata.artwork).toEqual([]);
  expect(mediaSession.playbackState).toBe('paused');
});
