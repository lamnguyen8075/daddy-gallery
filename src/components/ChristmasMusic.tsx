import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "ba-gallery-yt-jazz-carol-v2";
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
  PlayerState: { ENDED: number; PLAYING: number; PAUSED: number; CUED: number };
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

    if (document.getElementById("youtube-iframe-api")) return;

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
  });
}

function userWantsMusic() {
  return sessionStorage.getItem(STORAGE_KEY) !== "off";
}

function tryAutoplay(player: YtPlayer) {
  if (!userWantsMusic()) return;
  try {
    // Muted autoplay is allowed by most browsers; unmute right after.
    player.mute();
    player.seekTo(YT_START_SECONDS, true);
    player.playVideo();
    player.setVolume(60);
    window.setTimeout(() => {
      try {
        player.unMute();
        player.setVolume(60);
        if (player.getPlayerState() !== window.YT?.PlayerState.PLAYING) {
          player.playVideo();
        }
      } catch {
        // ignore
      }
    }, 250);
  } catch {
    // ignore
  }
}

export function ChristmasMusic() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YtPlayer | null>(null);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let unlockBound = false;
    const retryTimers: number[] = [];

    function bindUnlock(player: YtPlayer) {
      if (unlockBound) return;
      unlockBound = true;

      const unlock = () => {
        if (!userWantsMusic()) return;
        try {
          player.unMute();
          player.setVolume(60);
          player.playVideo();
        } catch {
          // ignore
        }
      };

      for (const eventName of ["pointerdown", "touchstart", "keydown", "scroll", "wheel"] as const) {
        window.addEventListener(eventName, unlock, { once: true, passive: true });
      }
    }

    async function setup() {
      await loadYouTubeApi();
      if (cancelled || !hostRef.current || !window.YT) return;

      window.__baGalleryYtPlayer?.destroy();
      window.__baGalleryYtPlayer = undefined;

      const player = new window.YT.Player(hostRef.current, {
        height: 180,
        width: 320,
        videoId: YT_VIDEO_ID,
        playerVars: {
          autoplay: 1,
          mute: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          start: YT_START_SECONDS,
        },
        events: {
          onReady: ({ target }) => {
            if (cancelled) return;
            playerRef.current = target;
            window.__baGalleryYtPlayer = target;
            setReady(true);
            tryAutoplay(target);
            bindUnlock(target);

            // A few retries help when the iframe finishes loading late.
            for (const delay of [500, 1200, 2500]) {
              retryTimers.push(
                window.setTimeout(() => {
                  if (cancelled || !userWantsMusic()) return;
                  if (target.getPlayerState() === window.YT?.PlayerState.PLAYING) return;
                  tryAutoplay(target);
                }, delay),
              );
            }
          },
          onStateChange: ({ data, target }) => {
            if (!window.YT) return;
            if (data === window.YT.PlayerState.PLAYING) {
              setPlaying(true);
              if (userWantsMusic()) {
                try {
                  target.unMute();
                  target.setVolume(60);
                } catch {
                  // ignore
                }
              }
            }
            if (data === window.YT.PlayerState.PAUSED) setPlaying(false);
            if (data === window.YT.PlayerState.ENDED) {
              target.seekTo(YT_START_SECONDS, true);
              target.playVideo();
            }
          },
        },
      });

      playerRef.current = player;
      window.__baGalleryYtPlayer = player;
    }

    void setup();

    return () => {
      cancelled = true;
      for (const timer of retryTimers) window.clearTimeout(timer);
    };
  }, []);

  function toggle() {
    const player = playerRef.current ?? window.__baGalleryYtPlayer;
    if (!player || !window.YT) return;

    const state = player.getPlayerState();
    if (state === window.YT.PlayerState.PLAYING) {
      player.pauseVideo();
      sessionStorage.setItem(STORAGE_KEY, "off");
      setPlaying(false);
      return;
    }

    sessionStorage.setItem(STORAGE_KEY, "on");
    player.unMute();
    player.setVolume(60);
    player.playVideo();
    setPlaying(true);
  }

  return (
    <>
      {/* Keep a real-sized offscreen player — tiny/hidden iframes often block autoplay. */}
      <div
        className="pointer-events-none fixed -left-[9999px] top-0 overflow-hidden opacity-0"
        aria-hidden="true"
      >
        <div ref={hostRef} />
      </div>
      <button
        type="button"
        onClick={toggle}
        disabled={!ready}
        aria-pressed={playing}
        aria-label={playing ? "Tắt nhạc Giáng sinh" : "Bật nhạc Giáng sinh"}
        className="christmas-music-btn fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-4 z-40 flex min-h-12 items-center gap-2 rounded-full bg-[#fff8ef]/96 px-3.5 py-2 text-[13px] text-ink shadow-[0_10px_28px_rgba(58,42,34,0.16)] ring-2 ring-[#e85d4c]/55 sm:bottom-6 sm:left-6 sm:text-[14px]"
      >
        <MusicMark playing={playing} />
        <span className="font-serif">{playing ? "Christmas Hits" : "Bật nhạc"}</span>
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
