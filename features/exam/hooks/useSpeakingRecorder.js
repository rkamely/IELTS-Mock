"use client";
import { useEffect, useRef, useState } from "react";

export function useSpeakingRecorder() {
  const [recording, setRecording] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [recordings, setRecordings] = useState({});
  const [recordError, setRecordError] = useState("");
  const active = useRef(null),
    pending = useRef(false),
    disposed = useRef(false),
    recordingsRef = useRef({});
  async function start(section, stillAllowed = () => true) {
    if (pending.current || active.current) return;
    pending.current = true;
    setRequesting(true);
    setRecordError("");
    let stream;
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
        throw Error("Microphone recording is unavailable in this browser.");
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (disposed.current || !stillAllowed()) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const recorder = new MediaRecorder(stream),
        chunks = [];
      let complete;
      const done = new Promise((resolve) => {
        complete = resolve;
      });
      active.current = { recorder, stream, done };
      recorder.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      recorder.onstop = () => {
        if (chunks.length) {
          const url = URL.createObjectURL(
            new Blob(chunks, { type: recorder.mimeType }),
          );
          const old = recordingsRef.current[section];
          if (old) URL.revokeObjectURL(old);
          recordingsRef.current = { ...recordingsRef.current, [section]: url };
          if (!disposed.current) setRecordings(recordingsRef.current);
        }
        stream.getTracks().forEach((t) => t.stop());
        active.current = null;
        if (!disposed.current) setRecording(false);
        complete(recordingsRef.current);
      };
      recorder.start();
      setRecording(true);
    } catch (error) {
      stream?.getTracks().forEach((t) => t.stop());
      active.current = null;
      if (!disposed.current)
        setRecordError(error.message || "Microphone access was denied.");
    } finally {
      pending.current = false;
      if (!disposed.current) setRequesting(false);
    }
  }
  function stop() {
    const item = active.current;
    if (!item) return Promise.resolve(recordingsRef.current);
    if (item.recorder.state === "recording") item.recorder.stop();
    item.stream.getTracks().forEach((t) => t.stop());
    return item.done;
  }
  useEffect(() => {
    disposed.current = false;
    return () => {
      disposed.current = true;
      stop();
    };
  }, []);
  return { recording, requesting, recordings, recordError, start, stop };
}
