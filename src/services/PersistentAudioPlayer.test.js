import { test, expect } from 'bun:test';
import { PersistentAudioPlayer } from './PersistentAudioPlayer';

class AudioStub extends EventTarget {
  src = ''; loop = true; volume = 1; currentTime = 0; calls = 0; rejected = false;
  load() {}
  play() { this.calls++; return this.rejected ? Promise.reject(new Error('blocked')) : Promise.resolve(); }
  pause() { this.dispatchEvent(new Event('pause')); }
}
function setup() {
  const audio = new AudioStub();
  const states = [];
  const player = new PersistentAudioPlayer(audio, {
    started: (track) => states.push(track.id), paused: () => states.push('paused'), stopped: () => states.push('stopped'),
  });
  const tracks = [{ id: 'rain', title: 'Chuva', url: 'https://example.org/rain.mp3' }, { id: 'noise', title: 'Ruído', url: 'https://example.org/noise.mp3' }];
  return { audio, player, tracks, states };
}

test('ended advances the same audio element through the playlist without subscribers', async () => {
  const { audio, player, tracks } = setup();
  await player.setQueue(tracks, 'rain');
  audio.dispatchEvent(new Event('ended'));
  expect(audio.src).toBe(tracks[1].url);
  expect(audio.calls).toBe(2);
  expect(audio.loop).toBe(false);
  expect(player.getSnapshot().currentTrackId).toBe('noise');
});
test('queue wraps at the end and previous selects the preceding track', async () => {
  const { audio, player, tracks, states } = setup();
  await player.setQueue(tracks, 'noise');
  await player.next();
  expect(audio.src).toBe(tracks[0].url);
  await player.previous();
  expect(audio.src).toBe(tracks[1].url);
  expect(states.at(-1)).toBe('noise');
});
test('playback reports playing only after successful play and pause preserves the track', async () => {
  const { player, tracks } = setup();
  await player.setQueue(tracks, 'rain');
  expect(player.getSnapshot().isPlaying).toBe(true);
  player.pause();
  expect(player.getSnapshot().isPlaying).toBe(false);
  expect(player.getSnapshot().currentTrackId).toBe('rain');
});
test('rejected play exposes an error and never claims playing', async () => {
  const { audio, player, tracks } = setup();
  audio.rejected = true;
  await player.setQueue(tracks, 'rain');
  expect(player.getSnapshot().isPlaying).toBe(false);
  expect(player.getSnapshot().isLoading).toBe(false);
  expect(player.getSnapshot().error).toContain('Play');
});
test('stopping prevents ended from restarting audio and ignores companion events', async () => {
  const { audio, player, tracks } = setup();
  await player.setQueue(tracks, 'rain');
  player.stop();
  audio.dispatchEvent(new Event('ended'));
  audio.dispatchEvent(new Event('playing'));
  expect(audio.calls).toBe(1);
  expect(player.getSnapshot().currentTrackId).toBe(null);
  expect(player.getSnapshot().isPlaying).toBe(false);
});
