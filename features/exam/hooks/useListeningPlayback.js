"use client";
import { useEffect, useRef, useState } from "react";
import { listeningRemaining } from "@/lib/exam-rules";

export function useListeningPlayback({
  enabled,
  tracks,
  onRemaining,
  onPartChange,
  onCheckingStart,
}) {
  const audioRef = useRef(null);
  const completed = useRef(new Set());
  const stopped = useRef(false);
  const indexRef = useRef(0);
  const callbacks = useRef({ onRemaining, onPartChange, onCheckingStart });
  callbacks.current = { onRemaining, onPartChange, onCheckingStart };
  const [trackIndex, setTrackIndex] = useState(0);
  const [audioState, setAudioState] = useState("loading");
  const [checking, setChecking] = useState(false);
  const current = tracks[trackIndex];

  function completeTrack(expectedIndex) {
    if (
      stopped.current ||
      expectedIndex !== indexRef.current ||
      completed.current.has(expectedIndex)
    )
      return;
    completed.current.add(expectedIndex);
    if (expectedIndex < tracks.length - 1) {
      const nextIndex = expectedIndex + 1;
      if (tracks[nextIndex].part !== tracks[expectedIndex].part)
        callbacks.current.onPartChange(tracks[nextIndex].part - 1);
      indexRef.current = nextIndex;
      setTrackIndex(nextIndex);
    } else {
      audioRef.current?.pause();
      setChecking(true);
      setAudioState("complete");
      callbacks.current.onCheckingStart();
    }
  }
  function tick() {
    if (
      stopped.current ||
      checking ||
      !current ||
      completed.current.has(trackIndex)
    )
      return;
    const audio = audioRef.current;
    const position = audio?.currentTime || 0;
    if (current.examEnd != null && position >= current.examEnd) {
      completeTrack(trackIndex);
      return;
    }
    callbacks.current.onRemaining(
      listeningRemaining(tracks, trackIndex, position),
    );
  }
  function resume() {
    if (stopped.current || checking || completed.current.has(trackIndex))
      return;
    const audio = audioRef.current;
    if (!audio) return;
    const index = trackIndex;
    audio
      .play()
      .then(() => {
        if (
          !stopped.current &&
          indexRef.current === index &&
          !completed.current.has(index)
        )
          setAudioState("playing");
      })
      .catch(() => {
        if (
          !stopped.current &&
          indexRef.current === index &&
          !completed.current.has(index)
        )
          setAudioState("blocked");
      });
  }
  function stop() {
    stopped.current = true;
    audioRef.current?.pause();
  }
  useEffect(() => {
    stopped.current = false;
    return () => {
      stopped.current = true;
      audioRef.current?.pause();
    };
  }, []);
  useEffect(() => {
    if (!enabled || checking) return;
    setAudioState("loading");
    resume();
  }, [enabled, trackIndex, checking]);
  useEffect(() => {
    if (!enabled || checking) return;
    const id = setInterval(tick, 200);
    return () => clearInterval(id);
  }, [enabled, trackIndex, checking]);
  return {
    audioRef,
    track: current,
    trackIndex,
    trackCount: tracks.length,
    checking,
    audioState,
    resume,
    stop,
    onAudioEnd: () => completeTrack(trackIndex),
    onTimeUpdate: tick,
    onPlaying: () => {
      if (!stopped.current && !completed.current.has(trackIndex))
        setAudioState("playing");
    },
    onPause: () => {
      if (
        !stopped.current &&
        !checking &&
        !completed.current.has(trackIndex) &&
        !audioRef.current?.ended
      )
        setAudioState("paused");
    },
    onError: () => {
      if (!stopped.current && !completed.current.has(trackIndex))
        setAudioState("error");
    },
  };
}
