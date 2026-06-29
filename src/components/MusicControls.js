import React, { useRef } from 'react';
import './MusicControls.css';

function MusicControls({
  track,
  isPlaying,
  onPlayPauseToggle,
  onSkipNext,
  onSkipPrevious,
  onSeek,
  onVolumeChange,
  volume = 0.8,
  isMuted = false,
  onMuteToggle,
  isLooping = false,
  onLoopToggle,
  isShuffled = false,
  onShuffleToggle,
  playedSeconds = 0,
  durationSeconds = 0,
  isLiked = false,
  onLikeToggle,
  showQueue = false,
  onQueueToggle,
}) {
  const progressBarRef = useRef(null);

  const formatTime = (secs) => {
    if (isNaN(secs)) return '0:00';
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleProgressBarClick = (e) => {
    if (!progressBarRef.current || durationSeconds === 0) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const fraction = Math.max(0, Math.min(1, clickX / width));
    onSeek(fraction);
  };

  const progressPercent = durationSeconds > 0 ? (playedSeconds / durationSeconds) * 100 : 0;

  return (
    <div className="music-controls-bar">
      {/* Left Column: Track Meta details */}
      <div className="controls-song-info">
        {track ? (
          <>
            <img
              src={track.thumbnail}
              alt={track.title}
              className="controls-thumbnail"
            />
            <div className="controls-meta">
              <span className="controls-title" dangerouslySetInnerHTML={{ __html: track.title }} />
              <span className="controls-artist">{track.channelTitle}</span>
            </div>
            {onLikeToggle && (
              <button
                onClick={() => onLikeToggle(track)}
                className={`controls-like-btn ${isLiked ? 'liked' : ''}`}
                title={isLiked ? 'Remove from Liked' : 'Add to Liked'}
              >
                {isLiked ? '❤️' : '♡'}
              </button>
            )}
          </>
        ) : (
          <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
            No track selected
          </span>
        )}
      </div>

      {/* Middle Column: Playback Controls and slider */}
      <div className="controls-center-panel">
        <div className="playback-buttons">
          <button
            onClick={onShuffleToggle}
            className={`btn-ctrl ${isShuffled ? 'active' : ''}`}
            title="Shuffle"
          >
            🔀
          </button>
          <button onClick={onSkipPrevious} className="btn-ctrl" title="Previous">
            ⏮️
          </button>
          <button
            onClick={onPlayPauseToggle}
            className="btn-ctrl btn-play-pause"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? '⏸️' : '▶️'}
          </button>
          <button onClick={onSkipNext} className="btn-ctrl" title="Next">
            ⏭️
          </button>
          <button
            onClick={onLoopToggle}
            className={`btn-ctrl ${isLooping ? 'active' : ''}`}
            title="Repeat/Loop"
          >
            🔁
          </button>
        </div>

        <div className="progress-slider-container">
          <span className="time-stamp">{formatTime(playedSeconds)}</span>
          <div
            className="slider-bar-wrapper"
            ref={progressBarRef}
            onClick={handleProgressBarClick}
          >
            <div
              className="slider-progress"
              style={{ width: `${progressPercent}%` }}
            >
              <div className="slider-handle" />
            </div>
          </div>
          <span className="time-stamp">
            {track?.duration ? track.duration : formatTime(durationSeconds)}
          </span>
        </div>
      </div>

      {/* Right Column: Audio details */}
      <div className="controls-right-panel">
        {onQueueToggle && (
          <button
            onClick={onQueueToggle}
            className={`btn-queue ${showQueue ? 'active' : ''}`}
            title="Play Queue"
          >
            Queue 🗒️
          </button>
        )}

        <div className="volume-control-wrapper">
          <button
            onClick={onMuteToggle}
            className="btn-ctrl"
            style={{ width: '24px', height: '24px', fontSize: '14px' }}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted || volume === 0 ? '🔇' : '🔊'}
          </button>
          <input
            type="range"
            min="0"
            max="100"
            value={isMuted ? 0 : volume * 100}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value) / 100)}
            className="volume-slider"
            title="Volume"
          />
        </div>
      </div>
    </div>
  );
}

export default MusicControls;
