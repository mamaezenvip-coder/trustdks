import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { PersistentAudioPlayer } from '@/services/PersistentAudioPlayer';
import logo from '@/assets/mamae-zen-logo.png';
import { supabase } from '@/integrations/supabase/client';
import { backgroundAudioService } from '@/services/BackgroundAudioService';

export interface PlayableTrack {
  id: string;
  title: string;
  subtitle?: string | null;
  audio_path: string;
  cover_path?: string | null;
}

const client = supabase as any;
const SIGNED_URL_TTL = 60 * 60 * 6; // 6h

const signedUrlCache = new Map<string, { url: string; expires: number }>();

async function getSignedUrl(path: string): Promise<string> {
  const cached = signedUrlCache.get(path);
  if (cached && cached.expires > Date.now()) return cached.url;
  const { data, error } = await client.storage.from('media').createSignedUrl(path, SIGNED_URL_TTL);
  if (error || !data?.signedUrl) throw error || new Error('signed url failed');
  signedUrlCache.set(path, { url: data.signedUrl, expires: Date.now() + (SIGNED_URL_TTL - 60) * 1000 });
  return data.signedUrl;
}

async function getPublicOrSignedCover(path?: string | null): Promise<string | undefined> {
  if (!path) return undefined;
  if (path.startsWith('/') || path.startsWith('http')) return new URL(path, window.location.origin).href;
  try {
    return await getSignedUrl(path);
  } catch {
    return undefined;
  }
}

let player: PersistentAudioPlayer | null = null;
function getPlayer() {
  if (!player) {
    player = new PersistentAudioPlayer(backgroundAudioService.getAudioElement(), {
      started: (track) => backgroundAudioService.startAudio(track.id, {
        title: track.title, artist: track.subtitle || 'Mamãe Zen', artwork: track.artwork || logo,
      }, 'native'),
      paused: () => backgroundAudioService.pauseAudio(),
      stopped: () => backgroundAudioService.stopAudio(),
    });
  }
  return player;
}

export const useNativeMediaPlayer = () => {
  const controller = getPlayer();
  const state = useSyncExternalStore(controller.subscribe, controller.getSnapshot);
  const token = useRef(0);
  const [resolving, setResolving] = useState(false);
  const [resolveError, setResolveError] = useState<string | null>(null);

  const bindControls = useCallback(() => {
    backgroundAudioService.setControlHandlers({
      play: () => { void controller.resume(); }, pause: controller.pause, stop: controller.stop,
      nexttrack: () => { void controller.next(); }, previoustrack: () => { void controller.previous(); },
    });
  }, [controller]);

  useEffect(() => () => {
    ++token.current;
    if (backgroundAudioService.getState().source === 'native') controller.stop();
  }, [controller]);

  const play = useCallback(async (track: PlayableTrack, queue: PlayableTrack[] = [track]) => {
    const request = ++token.current;
    setResolving(true);
    setResolveError(null);
    if (backgroundAudioService.getState().source === 'youtube') {
      // Stop the iframe before replacing the shared element's source.
      backgroundAudioService.stopCurrentPlayer();
    }
    try {
      const resolved = await Promise.all(queue.map(async (item) => {
        try {
          const [url, artwork] = await Promise.all([
            item.audio_path.startsWith('/') || item.audio_path.startsWith('http')
              ? Promise.resolve(new URL(item.audio_path, window.location.origin).href)
              : getSignedUrl(item.audio_path),
            getPublicOrSignedCover(item.cover_path),
          ]);
          return { ...item, url, artwork };
        } catch (error) { if (item.id === track.id) throw error; return null; }
      }));
      if (request !== token.current) return;
      bindControls();
      await controller.setQueue(resolved.filter((item) => item !== null), track.id);
    } catch {
      if (request === token.current) setResolveError('Não foi possível carregar o som. Tente novamente.');
    } finally { if (request === token.current) setResolving(false); }
  }, [controller, bindControls]);

  const stop = useCallback(() => { ++token.current; setResolving(false); controller.stop(); }, [controller]);
  return { ...state, isLoading: state.isLoading || resolving, error: resolveError || state.error,
    play, pause: controller.pause, resume: controller.resume, stop,
    next: controller.next, previous: controller.previous, setVolume: controller.setVolume };
};
