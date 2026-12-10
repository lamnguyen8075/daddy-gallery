import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "ba-gallery-yt-hits-v5";
const YT_VIDEO_ID = "ujI7fTV4UGM";
const YT_START_SECONDS = 704;

type YtPlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getPlayerState: () => number;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setVolume: (volume: number) => void;
  destroy: () => void;
};

type YtNamespace = {
  Player: new (
    element: HTMLElement | string,
    options: {
      height?: string | number;
      width?: string | number;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YtPlayer }) => void;
        onStateChange?: (event: { data: number; target: YtPlayer }) => void;
      };
    },
  ) => YtPlayer;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    CUED: number;
    UNSTARTED: number;
  };
};

declare global {
  interface Window {
    YT?: YtNamespace;
    onYouTubeIframeAPIReady?: () => void;
    __baGalleryYtPlayer?: YtPlayer;
    __baGalleryYtReadyWaiters?: Array<() => void>;
  }
}

function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve();

  return new Promise<void>((resolve) => {
    const waiters = (window.__baGalleryYtReadyWaiters ??= []);
    waiters.push(resolve);

    if (!document.getElementById("youtube-iframe-api")) {
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previous?.();
        const queue = window.__baGalleryYtReadyWaiters ?? [];
        window.__baGalleryYtReadyWaiters = [];
        for (const waiter of queue) waiter();
      };

      const script = document.createElement("script");
      script.id = "youtube-iframe-api";
      script.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(script);
    }
  });
}

function userWantsMusic() {
  return sessionStorage.getItem(STORAGE_KEY) !== "off";
}

function playLoud(player: YtPlayer) {
  player.unMute();
  player.setVolume(70);
  player.seekTo(YT_START_SECONDS, true);
  player.playVideo();
}

export function ChristmasMusic() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YtPlayer | null>(null);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];

    async function setup() {
      await loadYouTubeApi();
      if (cancelled || !hostRef.current || !window.YT) return;

      try {
        window.__baGalleryYtPlayer?.destroy();
      } catch {
        // ignore
      }
      window.__baGalleryYtPlayer = undefined;

      const player = new window.YT.Player(hostRef.current, {
        height: 200,
        width: 356,
        videoId: YT_VIDEO_ID,
        playerVars: {
          autoplay: 1,
          mute: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          enablejsapi: 1,
          origin: window.location.origin,
          start: YT_START_SECONDS,
        },
        events: {
          onReady: ({ target }) => {
            if (cancelled) return;
            playerRef.current = target;
            window.__baGalleryYtPlayer = target;
            setReady(true);

            const iframe = hostRef.current?.querySelector("iframe");
            if (iframe) {
              iframe.setAttribute(
                "allow",
                "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
              );
            }

            if (!userWantsMusic()) return;

            try {
              playLoud(target);
            } catch {
              // ignore
            }

            for (const delay of [600, 1500, 3000]) {
              timers.push(
                window.setTimeout(() => {
                  if (cancelled || !userWantsMusic()) return;
                  if (target.getPlayerState() === window.YT?.PlayerState.PLAYING && !target.isMuted()) {
                    return;
                  }
                  try {
                    playLoud(target);
                  } catch {
                    // ignore
                  }
                }, delay),
              );
            }
          },
          onStateChange: ({ data, target }) => {
            if (!window.YT) return;
            if (data === window.YT.PlayerState.PLAYING) setPlaying(true);
            if (data === window.YT.PlayerState.PAUSED) setPlaying(false);
            if (data === window.YT.PlayerState.ENDED) playLoud(target);
          },
        },
      });

      playerRef.current = player;
      window.__baGalleryYtPlayer = player;
    }

    void setup();

    return () => {
      cancelled = true;
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, []);

  function toggle() {
    const player = playerRef.current ?? window.__baGalleryYtPlayer;
    if (!player || !window.YT) return;

    if (player.getPlayerState() === window.YT.PlayerState.PLAYING && !player.isMuted()) {
      player.pauseVideo();
      sessionStorage.setItem(STORAGE_KEY, "off");
      setPlaying(false);
      return;
    }

    sessionStorage.setItem(STORAGE_KEY, "on");
    playLoud(player);
    setPlaying(true);
  }

  return (
    <>
      <div
        className="pointer-events-none fixed bottom-0 left-0 z-0 h-px w-px overflow-hidden opacity-[0.01]"
        aria-hidden="true"
      >
        <div ref={hostRef} className="h-[200px] w-[356px]" />
      </div>

      <button
        type="button"
        onClick={toggle}
        disabled={!ready}
        aria-pressed={playing}
        aria-label={playing ? "Tắt nhạc" : "Bật nhạc"}
        title={playing ? "Tắt nhạc" : "Bật nhạc"}
        className="christmas-music-btn fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#fff8ef]/96 text-ink shadow-[0_10px_28px_rgba(58,42,34,0.16)] ring-2 ring-[#e85d4c]/55 disabled:opacity-50 sm:bottom-6 sm:left-6"
      >
        <MusicMark playing={playing} />
      </button>
    </>
  );
}

function MusicMark({ playing }: { playing: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      {playing ? (
        <path d="M9 8v8M15 8v8" fill="none" stroke="#e85d4c" strokeWidth="2.4" strokeLinecap="round" />
      ) : (
        <path
          d="M10 8.5v7l6-3.5z"
          fill="#2f9e5a"
          stroke="#2f9e5a"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
