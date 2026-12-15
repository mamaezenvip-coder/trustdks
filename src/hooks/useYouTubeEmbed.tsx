import { useState, useRef, useCallback, useEffect } from 'react';
import { backgroundAudioService } from '@/services/BackgroundAudioService';
import logo from '@/assets/mamae-zen-logo.png';

interface YouTubeMetadata {
  title?: string;
  artist?: string;
  artwork?: string;
}

export interface YouTubeQueueTrack extends YouTubeMetadata { id: string }

interface YouTubeState {
  isPlaying: boolean;
  currentVideoId: string | null;
  volume: number;
  isLoading: boolean;
}

const HOST_ID = 'mamae-zen-persistent-audio-host';
const MOUNT_ID = 'mamae-zen-youtube-player';

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

/** Player único e persistente — nunca é recriado nem re-parenteado. */
let ytPlayer: any = null;
let ytApiPromise: Promise<any> | null = null;

const getHost = (): HTMLDivElement | null => {
  if (typeof document === 'undefined') return null;
  let host = document.getElementById(HOST_ID) as HTMLDivElement | null;
  if (!host) {
    host = document.createElement('div');
    host.id = HOST_ID;
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText =
      'position:fixed;left:-320px;bottom:0;width:240px;height:135px;opacity:0.01;pointer-events:none;z-index:-1;overflow:hidden;';
    document.body.appendChild(host);

    const mount = document.createElement('div');
    mount.id = MOUNT_ID;
    mount.style.cssText = 'width:100%;height:100%;';
    host.appendChild(mount);
  }
  return host;
};

const loadYouTubeApi = (): Promise<any> => {
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    if (window.YT?.Player) {
      resolve(window.YT);
      return;
    }

    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve(window.YT);
    };

    if (!document.querySelector('script[data-mz-yt-api]')) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.dataset.mzYtApi = 'true';
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
};

export const useYouTubeEmbed = () => {
  const persistedAudioState = backgroundAudioService.getState();
  const [state, setState] = useState<YouTubeState>({
    isPlaying: persistedAudioState.source === 'youtube' && persistedAudioState.isPlaying,
    currentVideoId: persistedAudioState.source === 'youtube' ? persistedAudioState.currentVideoId : null,
    volume: persistedAudioState.volume,
    isLoading: false,
  });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const hiddenContainerRef = useRef<HTMLDivElement | null>(null);
  const volumeRef = useRef(state.volume);
  const userPausedRef = useRef(false);
  const playTokenRef = useRef(0);
  const queueRef = useRef<YouTubeQueueTrack[]>([]);
  const currentRef = useRef<YouTubeQueueTrack | null>(null);
  const playRef = useRef<(id: string, visible?: boolean, metadata?: YouTubeMetadata, queue?: YouTubeQueueTrack[]) => Promise<void>>();
  const advance = useCallback((direction: number) => {
    const queue = queueRef.current;
    if (!queue.length) return;
    const index = queue.findIndex((track) => track.id === currentRef.current?.id);
    const track = queue[(index + direction + queue.length) % queue.length];
    void playRef.current?.(track.id, true, track, queue);
  }, []);

  volumeRef.current = state.volume;


  const isIOS =
    typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);

  /**
   * O iframe nunca muda de pai (isso derrubava o áudio). Em vez disso, o host
   * fixo é posicionado exatamente sobre o container visível.
   */
  const hideHost = useCallback(() => {
    const host = document.getElementById(HOST_ID) as HTMLDivElement | null;
    if (!host) return;
    host.style.cssText =
      'position:fixed;left:-320px;bottom:0;width:240px;height:135px;opacity:0.01;pointer-events:none;z-index:-1;overflow:hidden;';
  }, []);

  const syncHostPosition = useCallback(() => {
    const host = getHost();
    if (!host) return;

    const target = containerRef.current;
    const rect = target?.getBoundingClientRect();
    const hasVideo = !!ytPlayer && !!state.currentVideoId;
    const visible =
      hasVideo &&
      !!rect &&
      rect.width > 4 &&
      rect.height > 4 &&
      rect.bottom > 0 &&
      rect.top < window.innerHeight;

    if (visible && rect) {
      host.style.cssText = `position:fixed;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px;opacity:1;pointer-events:auto;z-index:5;overflow:hidden;border-radius:12px;background:#000;`;
    } else {
      hideHost();
    }
  }, [hideHost, state.currentVideoId]);

  useEffect(() => {
    syncHostPosition();
    const onChange = () => {
      if (typeof document !== 'undefined' && document.hidden) return; // economiza CPU em background
      syncHostPosition();
    };
    window.addEventListener('scroll', onChange, true);
    window.addEventListener('resize', onChange);
    const timer = window.setInterval(onChange, 400);

    return () => {
      window.removeEventListener('scroll', onChange, true);
      window.removeEventListener('resize', onChange);
      window.clearInterval(timer);
      // Ao sair da aba de música o player volta a ficar oculto (áudio continua).
      hideHost();
    };
  }, [syncHostPosition, hideHost, state.currentVideoId]);



  const attachControlHandlers = useCallback(() => {
    backgroundAudioService.setControlHandlers({
      play: () => {
        userPausedRef.current = false;
        backgroundAudioService.prepareYouTubeCompanion();
        try {
          ytPlayer?.unMute?.();
          ytPlayer?.playVideo?.();
        } catch {
          /* player não pronto */
        }
      },
      pause: () => {
        userPausedRef.current = true;
        try {
          ytPlayer?.pauseVideo?.();
        } catch {
          /* noop */
        }
        backgroundAudioService.pauseAudio();
        setState((prev) => ({ ...prev, isPlaying: false }));
      },
      stop: () => {
        currentRef.current = null;
        ++playTokenRef.current;
        userPausedRef.current = true;
        try {
          ytPlayer?.stopVideo?.();
        } catch {
          /* noop */
        }
        backgroundAudioService.stopAudio();
        setState((prev) => ({ ...prev, isPlaying: false, currentVideoId: null, isLoading: false }));
      },
      nexttrack: () => advance(1),
      previoustrack: () => advance(-1),
    });
  }, [advance]);

  const play = useCallback(
    async (videoId: string, _showVisible: boolean = true, metadata?: YouTubeMetadata, queue?: YouTubeQueueTrack[]) => {
      backgroundAudioService.prepareYouTubeCompanion();
      currentRef.current = { id: videoId, ...metadata, artwork: metadata?.artwork || logo };
      if (queue?.length) queueRef.current = [...queue];
      else if (!queueRef.current.some((item) => item.id === videoId)) queueRef.current = [currentRef.current];
      // Register metadata and controls in the click, before loading the iframe API.
      // Only YouTube's PLAYING event may confirm actual playback.
      backgroundAudioService.prepareAudio(videoId, currentRef.current);
      attachControlHandlers();
      const token = ++playTokenRef.current; // "última ação vence"
      userPausedRef.current = false;
      setState((prev) => ({ ...prev, isPlaying: false, isLoading: true, currentVideoId: videoId }));
      getHost();
      syncHostPosition();


      const YT = await loadYouTubeApi();
      if (token !== playTokenRef.current) return; // usuário parou/trocou enquanto carregava
      if (!YT?.Player) {
        setState((prev) => ({ ...prev, isLoading: false }));
        return;
      }

      const finishStart = () => {
        if (token !== playTokenRef.current) {
          try { ytPlayer?.stopVideo?.(); } catch { /* noop */ }
          return;
        }
        setState((prev) => ({ ...prev, isLoading: false }));
        attachControlHandlers();

      };

      if (ytPlayer?.loadVideoById) {
        try {
          ytPlayer.loadVideoById({ videoId, startSeconds: 0 });
          ytPlayer.unMute?.();
          ytPlayer.setVolume?.(volumeRef.current);
          ytPlayer.playVideo?.();
          finishStart();
          return;
        } catch {
          ytPlayer = null;
        }
      }

      ytPlayer = new YT.Player(MOUNT_ID, {
        videoId,
        host: 'https://www.youtube.com',
        playerVars: {
          autoplay: 1,
          controls: 1,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          loop: 0,
          enablejsapi: 1,
          origin: window.location.origin,
          fs: 1,
          iv_load_policy: 3,
          cc_load_policy: 0,
        },
        events: {
          onReady: (event: any) => {
            if (token !== playTokenRef.current || !currentRef.current) return;
            try {
              event.target.unMute();
              event.target.setVolume(volumeRef.current);
              event.target.playVideo();
            } catch {
              /* noop */
            }
            finishStart();
          },
          onStateChange: (event: any) => {
            const YTState = window.YT?.PlayerState;
            if (!YTState || !currentRef.current) return;

            if (event.data === YTState.PLAYING) {
              setState((prev) => ({ ...prev, isPlaying: true, isLoading: false }));
              const track = currentRef.current;
              if (track) backgroundAudioService.startAudio(track.id, track);
            } else if (event.data === YTState.PAUSED) {
              setState((prev) => ({ ...prev, isPlaying: false, isLoading: false }));
              backgroundAudioService.pauseAudio();

            } else if (event.data === YTState.BUFFERING) {
              setState((prev) => ({ ...prev, isLoading: true }));
            } else if (event.data === YTState.ENDED) {
              advance(1);
            }
          },
          onError: () => {
            if (!currentRef.current) return;
            setState((prev) => ({ ...prev, isLoading: false, isPlaying: false }));
            backgroundAudioService.pauseAudio();
          },
        },
      });
    },
    [attachControlHandlers, syncHostPosition, advance],
  );

  playRef.current = play;

  const pause = useCallback(() => {
    userPausedRef.current = true;
    try {
      ytPlayer?.pauseVideo?.();
    } catch {
      /* noop */
    }
    backgroundAudioService.pauseAudio();
    setState((prev) => ({ ...prev, isPlaying: false, isLoading: false }));
  }, []);

  const resume = useCallback(() => {
    if (!state.currentVideoId) return;
    userPausedRef.current = false;
    backgroundAudioService.prepareYouTubeCompanion();

    try {
      ytPlayer?.unMute?.();
      ytPlayer?.setVolume?.(volumeRef.current);
      ytPlayer?.playVideo?.();
    } catch {
      /* noop */
    }
    // PLAYING from YouTube, not the button click, confirms successful playback.
  }, [state.currentVideoId]);

  const stop = useCallback(() => {
    currentRef.current = null;
    userPausedRef.current = true;
    playTokenRef.current += 1; // cancela qualquer play() ainda carregando
    try {
      ytPlayer?.pauseVideo?.();
    } catch {
      /* noop */
    }
    try {
      ytPlayer?.stopVideo?.();
    } catch {
      // Player em estado inválido: destrói para garantir que o áudio pare.
      try { ytPlayer?.destroy?.(); } catch { /* noop */ }
      ytPlayer = null;
    }
    hideHost();
    backgroundAudioService.stopAudio();
    setState((prev) => ({
      isPlaying: false,
      currentVideoId: null,
      volume: prev.volume,
      isLoading: false,
    }));
    syncHostPosition();
  }, [syncHostPosition, hideHost]);

  const resetPlayer = useCallback(() => {
    try {
      ytPlayer?.destroy?.();
    } catch {
      /* noop */
    }
    ytPlayer = null;
    const host = getHost();
    if (host && !document.getElementById(MOUNT_ID)) {
      const mount = document.createElement('div');
      mount.id = MOUNT_ID;
      mount.style.cssText = 'width:100%;height:100%;';
      host.appendChild(mount);
    }
  }, []);

  const setVolume = useCallback((volume: number) => {
    volumeRef.current = volume;
    setState((prev) => ({ ...prev, volume }));
    try {
      ytPlayer?.setVolume?.(volume);
    } catch {
      /* noop */
    }
    backgroundAudioService.setVolume(volume);
  }, []);

  return {
    isPlaying: state.isPlaying,
    currentVideoId: state.currentVideoId,
    volume: state.volume,
    isLoading: state.isLoading,
    isIOS,
    containerRef,
    hiddenContainerRef,
    play,
    pause,
    resume,
    stop,
    resetPlayer,
    next: () => advance(1),
    previous: () => advance(-1),
    setVolume,
  };
};

export default useYouTubeEmbed;
