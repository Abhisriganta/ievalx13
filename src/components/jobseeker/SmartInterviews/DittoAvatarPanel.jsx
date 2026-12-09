/**
 * DittoAvatarPanel.jsx
 * src/components/jobseeker/SmartInterviews/DittoAvatarPanel.jsx
 *
 * Overlays on top of the existing AIRealtimeAvatar inside the same
 * `position: relative` container. Returns null when nothing is available,
 * so the animated SVG avatar shows through unchanged — zero regression risk.
 *
 * Two visual states:
 *   LISTENING (isAISpeaking = false) → static avatar photo
 *   SPEAKING  (isAISpeaking = true)  → Ditto lip-synced video, audio ON
 *
 * The static photo replaces the earlier idle-loop video. A still image is
 * steadier, has no loop-seam artifact, costs one cached HTTP request instead
 * of a continuously decoding video element, and makes the switch to the
 * talking video read as a clear state change.
 *
 * Props:
 *   photoUrl          string|null   Static avatar image (served at /ditto/photo)
 *   questionVideoUrl  string|null   Current question video (TTS audio baked in)
 *   isAISpeaking      bool          True while the AI is asking a question
 *   onQuestionVideoEnd () => void   Called when the question video finishes
 */

import { useRef, useEffect, useState, useCallback } from 'react';

export default function DittoAvatarPanel({
  photoUrl          = null,
  questionVideoUrl  = null,
  isAISpeaking      = false,
  onQuestionVideoEnd,
}) {
  const videoRef = useRef(null);

  const [videoLoaded, setVideoLoaded] = useState(false);
  const [photoLoaded, setPhotoLoaded] = useState(false);
  const [activeUrl,   setActiveUrl]   = useState(null);

  // Load a new question video when the URL changes
  useEffect(() => {
    if (!questionVideoUrl) {
      setActiveUrl(null);
      setVideoLoaded(false);
      return;
    }
    if (questionVideoUrl === activeUrl) return;
    setVideoLoaded(false);
    setActiveUrl(questionVideoUrl);
  }, [questionVideoUrl]); // eslint-disable-line

  // Play on speaking, pause + rewind on listening.
  //
  // isAISpeaking is set by the ditto_video WS handler the moment the URL
  // arrives, so in practice this effect fires as soon as videoLoaded flips —
  // i.e. the video starts the instant the browser has enough data, not after
  // a full download. The onEnded handler is what closes the turn.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    if (isAISpeaking && videoLoaded && activeUrl) {
      v.currentTime = 0;
      v.play().catch((e) => {
        // Autoplay-with-sound can be refused if the tab has no user gesture
        // yet. The interview always starts from a click, so this is rare —
        // but if it happens we must still end the turn or the session stalls
        // with the mic closed forever.
        console.warn('[Ditto] video play refused:', e?.name);
        onQuestionVideoEnd?.();
      });
    } else {
      v.pause();
      // Rewind so the next question starts clean rather than resuming
      // mid-sentence if the same URL is somehow reused.
      try { v.currentTime = 0; } catch { /* ignore */ }
    }
  }, [isAISpeaking, videoLoaded, activeUrl]); // eslint-disable-line

  const handleEnded = useCallback(() => {
    onQuestionVideoEnd?.();
  }, [onQuestionVideoEnd]);

  // Nothing to show — existing SVG avatar shows through
  if (!photoUrl && !activeUrl) return null;

  // Video is visible only while actually speaking AND fully buffered.
  // Until then the photo stays up, so there is never a black frame.
  const showVideo = isAISpeaking && !!activeUrl && videoLoaded;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 10,          // above the SVG avatar, below the subtitle (z 20)
        overflow: 'hidden',
        background: 'transparent',
      }}
    >
      {/* Static avatar photo — default state. Visible whenever the AI is not
          speaking, and also while a question video is still buffering, so
          there is never a black frame during the transition. */}
      {photoUrl && (
        <img
          src={photoUrl}
          alt=""
          draggable={false}
          onLoad={() => setPhotoLoaded(true)}
          onError={() => setPhotoLoaded(false)}
          style={{
            position:      'absolute',
            inset:         0,
            width:         '100%',
            height:        '100%',
            objectFit:     'cover',
            opacity:       showVideo ? 0 : (photoLoaded ? 1 : 0),
            transition:    'opacity 0.2s ease',
            userSelect:    'none',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Question video. muted={false} — the Chatterbox TTS audio is muxed
          into the MP4 by ditto_server's ffmpeg step. AIRealtimeSession drops
          the parallel audio_chunk WS messages while dittoVideoActiveRef is
          true, so there is exactly one audio source and no echo. */}
      {activeUrl && (
        <video
          ref={videoRef}
          src={activeUrl}
          muted={false}
          playsInline
          preload="auto"
          onCanPlay={() => setVideoLoaded(true)}
          onEnded={handleEnded}
          onError={() => {
            // A failed video must not leave isAISpeaking stuck true — that
            // would keep the mic closed and hang the interview. End the turn
            // and let the WS audio path take over on the next question.
            console.warn('[Ditto] video failed to load, ending turn');
            setVideoLoaded(false);
            onQuestionVideoEnd?.();
          }}
          style={{
            position:   'absolute',
            inset:      0,
            width:      '100%',
            height:     '100%',
            objectFit:  'cover',
            opacity:    showVideo ? 1 : 0,
            transition: 'opacity 0.2s ease',
          }}
        />
      )}
    </div>
  );
}
