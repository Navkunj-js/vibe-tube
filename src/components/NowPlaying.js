import React from 'react';
import './NowPlaying.css';

function NowPlaying({
  track,
  isPlaying,
  queue = [],
  onPlayQueueItem,
  onRemoveQueueItem,
  onClearQueue,
}) {
  if (!track) {
    return (
      <div className="now-playing-panel">
        <div className="ambient-backlight" />
        <div className="now-playing-content">
          <div className="vinyl-disc-wrapper">
            <div className="vinyl-disc">
              <div className="vinyl-center-spindle" />
            </div>
          </div>
          <div className="now-playing-info">
            <h3 className="now-playing-title" style={{ color: 'var(--text-tertiary)' }}>
              Select a song to start listening
            </h3>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="split-music-view">
      {/* Visualizer and Disk Center */}
      <div className="now-playing-panel">
        <div className="ambient-backlight" />
        <div className="now-playing-content">
          <span className="now-playing-tag">Now Playing</span>
          
          <div className="vinyl-disc-wrapper">
            <div className={`vinyl-disc spin-slow ${!isPlaying ? 'spin-paused' : ''}`}>
              <img
                src={track.thumbnail}
                alt="Artwork"
                className="vinyl-center-art"
              />
              <div className="vinyl-center-spindle" />
            </div>
          </div>

          <div className="now-playing-info">
            <h3 className="now-playing-title" dangerouslySetInnerHTML={{ __html: track.title }} />
            <p className="now-playing-channel">{track.channelTitle}</p>
          </div>

          {/* Equalizer animation */}
          <div className="audio-equalizer-wrapper">
            <div className={`equalizer-bar ${isPlaying ? 'equalizer-bar' : ''}`} style={{ animationPlayState: isPlaying ? 'running' : 'paused' }} />
            <div className={`equalizer-bar ${isPlaying ? 'equalizer-bar' : ''}`} style={{ animationPlayState: isPlaying ? 'running' : 'paused' }} />
            <div className={`equalizer-bar ${isPlaying ? 'equalizer-bar' : ''}`} style={{ animationPlayState: isPlaying ? 'running' : 'paused' }} />
            <div className={`equalizer-bar ${isPlaying ? 'equalizer-bar' : ''}`} style={{ animationPlayState: isPlaying ? 'running' : 'paused' }} />
            <div className={`equalizer-bar ${isPlaying ? 'equalizer-bar' : ''}`} style={{ animationPlayState: isPlaying ? 'running' : 'paused' }} />
          </div>
        </div>
      </div>

      {/* Play Queue Column Panel */}
      <div className="queue-panel">
        <div className="queue-header">
          <h3>Play Queue ({queue.length})</h3>
          {queue.length > 0 && (
            <button className="clear-btn" onClick={onClearQueue}>
              Clear
            </button>
          )}
        </div>
        
        <div className="queue-items-list">
          {queue.length === 0 ? (
            <p style={{ padding: '20px', fontSize: '12px', color: 'var(--text-tertiary)', textAlign: 'center' }}>
              Queue is empty. Add songs from list views.
            </p>
          ) : (
            queue.map((item, idx) => {
              const isActive = item.id === track.id;
              return (
                <div
                  key={`${item.id}-${idx}`}
                  className={`queue-item ${isActive ? 'active' : ''}`}
                  onClick={() => onPlayQueueItem(idx)}
                >
                  <img src={item.thumbnail} alt="" className="queue-art" />
                  <div className="queue-meta">
                    <span className="queue-song-title" dangerouslySetInnerHTML={{ __html: item.title }} />
                    <span className="queue-song-artist">{item.channelTitle}</span>
                  </div>
                  <button
                    className="queue-item-remove"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveQueueItem(idx);
                    }}
                    title="Remove from queue"
                  >
                    ×
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default NowPlaying;
