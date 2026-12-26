"use client";
import { AudioLines, Play, Volume2 } from "lucide-react";
import { getAudioUrl } from "@/data/books";
import { Button, Badge } from "@/components/ui";
import { QuestionSet } from "@/features/exam/components/Questions";
export function ListeningAudio({
  audioRef,
  bookId,
  track,
  trackIndex,
  trackCount,
  checking,
  audioState,
  setAudioState,
  onAudioEnd,
}) {
  return (
    <div className="audio-strip">
      <div className="audio-playing">
        <span className="audio-symbol">
          <AudioLines size={22} />
        </span>
        <div>
          <b>
            {checking
              ? "Answer checking time"
              : `Listening · Part ${track.part}`}
          </b>
          <small>
            {checking
              ? "Review your answers before time runs out."
              : audioState === "playing"
                ? "Audio is playing — listen carefully."
                : audioState === "blocked"
                  ? "Click play to begin the recording."
                  : "Loading the recording…"}
          </small>
        </div>
      </div>
      {!checking && (
        <>
          <audio
            ref={audioRef}
            src={getAudioUrl(bookId, track)}
            onEnded={onAudioEnd}
            onError={() => setAudioState("blocked")}
            preload="auto"
          />
          <label className="volume">
            <Volume2 size={18} />
            <input
              aria-label="Volume"
              type="range"
              min="0"
              max="1"
              step="0.05"
              defaultValue="1"
              onChange={(e) => {
                if (audioRef.current)
                  audioRef.current.volume = Number(e.target.value);
              }}
            />
          </label>
          {audioState === "blocked" && (
            <Button
              size="sm"
              onClick={() =>
                audioRef.current
                  .play()
                  .then(() => setAudioState("playing"))
                  .catch(() => setAudioState("blocked"))
              }
            >
              <Play size={16} /> Play audio
            </Button>
          )}
        </>
      )}
      <span className="audio-count">
        {checking ? "2 minutes" : `Track ${trackIndex + 1} of ${trackCount}`}
      </span>
    </div>
  );
}
export default function Listening({
  part,
  answerPanel,
  answered,
  ...questionProps
}) {
  return (
    <div className="exam-body listening-body">
      <section
        className="exam-pane answer-pane listening-content"
        ref={answerPanel}
      >
        <div className="pane-title">
          <div>
            <span className="eyebrow plain">
              LISTENING · {part.title.toUpperCase()}
            </span>
            <h2>
              Questions {part.range[0]}–{part.range[1]}
            </h2>
          </div>
          <Badge className="page-chip">{answered}/40 answered</Badge>
        </div>
        <QuestionSet groups={part.groups} {...questionProps} />
      </section>
    </div>
  );
}
