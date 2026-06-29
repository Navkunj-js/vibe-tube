import React from 'react';
import './SongList.css';

function SongList({
  songs = [],
  onSelectSong,
  activeSongId,
  onAddToQueue,
  onLikeToggle,
  likedSongIds = [],
  loading,
}) {
  if (loading) {
    return (
      <div className="song-list-container">
        <table className="song-table">
          <thead>
            <tr>
              <th className="col-index">#</th>
              <th>Title</th>
              <th className="col-views">Views</th>
              <th className="col-duration" style={{ textAlign: 'right' }}>Time</th>
              <th className="col-actions"></th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 6 }).map((_, idx) => (
              <tr key={idx} className="skeleton-row">
                <td className="col-index">
                  <div className="skeleton-index-circle skeleton" />
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div className="skeleton-image skeleton" />
                    <div>
                      <div className="skeleton-text skeleton-title-meta skeleton" />
                      <div className="skeleton-text skeleton-artist-meta skeleton" />
                    </div>
                  </div>
                </td>
                <td className="col-views">
                  <div className="skeleton-text skeleton" style={{ width: '60px' }} />
                </td>
                <td className="col-duration">
                  <div className="skeleton-text skeleton" style={{ width: '40px', marginLeft: 'auto' }} />
                </td>
                <td className="col-actions">
                  <div className="skeleton-text skeleton" style={{ width: '80px', marginLeft: 'auto' }} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (songs.length === 0) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-tertiary)' }}>
        No songs found. Try a different search!
      </div>
    );
  }

  return (
    <div className="song-list-container">
      <table className="song-table">
        <thead>
          <tr>
            <th className="col-index">#</th>
            <th>Title</th>
            <th className="col-views">Views</th>
            <th className="col-duration" style={{ textAlign: 'right' }}>Time</th>
            <th className="col-actions"></th>
          </tr>
        </thead>
        <tbody>
          {songs.map((song, index) => {
            const isActive = song.id === activeSongId;
            const isLiked = likedSongIds.includes(song.id);

            return (
              <tr
                key={song.id}
                className={`song-row ${isActive ? 'active' : ''}`}
                onClick={() => onSelectSong(song)}
              >
                <td className="col-index">
                  {isActive ? '🔊' : index + 1}
                </td>
                <td>
                  <div className="col-title">
                    <img src={song.thumbnail} alt="" className="col-title-art" />
                    <div className="col-title-meta">
                      <span className="col-title-name" dangerouslySetInnerHTML={{ __html: song.title }} />
                      <span className="col-title-artist">{song.channelTitle}</span>
                    </div>
                  </div>
                </td>
                <td className="col-views">
                  {song.viewCount ? `${song.viewCount} views` : '--'}
                </td>
                <td className="col-duration">
                  {song.duration || '--'}
                </td>
                <td className="col-actions" onClick={(e) => e.stopPropagation()}>
                  {onAddToQueue && (
                    <button
                      className="btn-song-action"
                      onClick={() => onAddToQueue(song)}
                      title="Add to queue"
                    >
                      ➕ Queue
                    </button>
                  )}
                  {onLikeToggle && (
                    <button
                      className={`btn-song-action btn-fav ${isLiked ? 'liked' : ''}`}
                      onClick={() => onLikeToggle(song)}
                      title={isLiked ? 'Remove from Liked' : 'Add to Liked'}
                    >
                      {isLiked ? '❤️' : '♡'}
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default SongList;
