import React, { useState, useEffect, useRef } from 'react';
import { X, Trash2 } from 'lucide-react';
import './NowPlaying.css';

function NowPlaying({
  track,
  isPlaying,
  queue = [],
  onPlayQueueItem,
  onRemoveQueueItem,
  onClearQueue,
  comments = [],
  onAddComment,
  recommendations = [],
  onPlayRecommended,
}) {
  const [rightPanelTab, setRightPanelTab] = useState('queue'); // queue, recommended
  const [newCommentText, setNewCommentText] = useState('');

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (newCommentText.trim() && onAddComment && track) {
      onAddComment(track.id, newCommentText.trim());
      setNewCommentText('');
    }
  };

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

          {/* Comments Section */}
          <div className="comments-section">
            <h4 className="comments-header">Comments ({comments.length})</h4>
            <form onSubmit={handleCommentSubmit} className="comment-form">
              <input
                type="text"
                placeholder="Add a public comment..."
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                className="comment-input"
              />
              <button type="submit" className="comment-submit-btn">Comment</button>
            </form>
            <div className="comments-list">
              {comments.map((c, i) => (
                <div key={i} className="comment-item">
                  <div className="comment-avatar">
                    {c.author ? c.author[0].toUpperCase() : 'U'}
                  </div>
                  <div className="comment-meta">
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <span className="comment-author">{c.author}</span>
                      <span className="comment-date">{c.date}</span>
                    </div>
                    <p className="comment-text">{c.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Play Queue Column Panel */}
      <div className="queue-panel">
        <div className="queue-header">
          <div className="queue-tabs" style={{ display: 'flex', gap: '12px' }}>
            <button
              className={`queue-tab-btn ${rightPanelTab === 'queue' ? 'active' : ''}`}
              onClick={() => setRightPanelTab('queue')}
            >
              Up Next ({queue.length})
            </button>
            <button
              className={`queue-tab-btn ${rightPanelTab === 'recommended' ? 'active' : ''}`}
              onClick={() => setRightPanelTab('recommended')}
            >
              Related
            </button>
          </div>
          {rightPanelTab === 'queue' && queue.length > 0 && (
            <button className="clear-btn" onClick={onClearQueue} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Trash2 size={12} />
              <span>Clear</span>
            </button>
          )}
        </div>
        
        <div className="queue-items-list">
          {rightPanelTab === 'queue' ? (
            queue.length === 0 ? (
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
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                );
              })
            )
          ) : (
            recommendations.length === 0 ? (
              <p style={{ padding: '20px', fontSize: '12px', color: 'var(--text-tertiary)', textAlign: 'center' }}>
                No recommendations found.
              </p>
            ) : (
              recommendations.map((item) => (
                <div
                  key={`rec-${item.id}`}
                  className="queue-item"
                  onClick={() => onPlayRecommended(item)}
                >
                  <img src={item.thumbnail} alt="" className="queue-art" />
                  <div className="queue-meta">
                    <span className="queue-song-title" dangerouslySetInnerHTML={{ __html: item.title }} />
                    <span className="queue-song-artist">{item.channelTitle}</span>
                  </div>
                </div>
              ))
            )
          )}
        </div>
      </div>
    </div>
  );
}

export default NowPlaying;
