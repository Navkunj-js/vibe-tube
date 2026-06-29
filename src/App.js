import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './App.css';
import SearchBar from './components/SearchBar';
import SongList from './components/SongList';
import BackgroundPlayer from './components/BackgroundPlayer';
import MusicControls from './components/MusicControls';
import NowPlaying from './components/NowPlaying';
import { MOCK_TRENDING_VIDEOS, getMockSearchResults } from './utils/mockData';

const API_KEY = 'AIzaSyDjqSGDfMjulKYVsSMNf8fHhT0M29FyDbE';

function App() {
  const [songs, setSongs] = useState([]);
  const [activeTrack, setActiveTrack] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  
  // Tab Routing
  const [activeTab, setActiveTab] = useState('home'); // home, history, liked, now-playing
  const [category, setCategory] = useState('All');
  const [mockMode, setMockMode] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');

  // Player States
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isLooping, setIsLooping] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [playedSeconds, setPlayedSeconds] = useState(0);
  const [durationSeconds, setDurationSeconds] = useState(0);

  // Play Queue
  const [queue, setQueue] = useState([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(-1);

  // Lists Persisted in Local Storage
  const [likedSongs, setLikedSongs] = useState(() => {
    const saved = localStorage.getItem('liked_songs');
    return saved ? JSON.parse(saved) : [];
  });
  const [playHistory, setPlayHistory] = useState(() => {
    const saved = localStorage.getItem('play_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [searchHistory, setSearchHistory] = useState(() => {
    const saved = localStorage.getItem('search_history');
    return saved ? JSON.parse(saved) : ['Lofi Girl', 'Rick Astley', 'Synthwave'];
  });

  const playerRef = useRef(null);

  // Apply theme attributes
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Sync state modifications to localStorage
  useEffect(() => {
    localStorage.setItem('liked_songs', JSON.stringify(likedSongs));
  }, [likedSongs]);

  useEffect(() => {
    localStorage.setItem('play_history', JSON.stringify(playHistory));
  }, [playHistory]);

  useEffect(() => {
    localStorage.setItem('search_history', JSON.stringify(searchHistory));
  }, [searchHistory]);

  // Fetch Trending Music on Start
  useEffect(() => {
    fetchTrending();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mockMode]);

  // Synchronize activeTrack with queue index shifts
  useEffect(() => {
    if (currentTrackIndex >= 0 && currentTrackIndex < queue.length) {
      const track = queue[currentTrackIndex];
      setActiveTrack(track);
      setPlayedSeconds(0);
      
      // Append to watch history
      setPlayHistory((prev) => {
        const filtered = prev.filter((item) => item.id !== track.id);
        return [track, ...filtered].slice(0, 30);
      });
    }
  }, [currentTrackIndex, queue]);

  // Helper: Parse ISO 8601 Duration
  const parseISODuration = (durationStr) => {
    if (!durationStr) return '';
    const match = durationStr.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return '';
    const hours = parseInt(match[1] || 0, 10);
    const minutes = parseInt(match[2] || 0, 10);
    const seconds = parseInt(match[3] || 0, 10);

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Helper: Format view numbers
  const formatViewCount = (count) => {
    if (!count) return '';
    const num = parseInt(count, 10);
    if (isNaN(num)) return count;
    if (num >= 1000000000) {
      return (num / 1000000000).toFixed(1).replace(/\.0$/, '') + 'B';
    }
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    }
    return num.toString();
  };

  // Fetch Trending Music Feed
  const fetchTrending = async () => {
    setLoading(true);
    setError('');
    setCategory('All');
    setSearchTerm('');

    if (mockMode) {
      setTimeout(() => {
        setSongs(MOCK_TRENDING_VIDEOS);
        setLoading(false);
      }, 400);
      return;
    }

    try {
      // Query popular videos specifically under Music category (category ID 10)
      const response = await axios.get('https://www.googleapis.com/youtube/v3/videos', {
        params: {
          part: 'snippet,statistics,contentDetails',
          chart: 'mostPopular',
          videoCategoryId: '10',
          maxResults: 12,
          key: API_KEY,
        },
      });

      const songsData = response.data.items.map((item) => ({
        id: item.id,
        title: item.snippet.title,
        thumbnail: item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default?.url,
        channelTitle: item.snippet.channelTitle,
        publishedAt: item.snippet.publishedAt,
        duration: parseISODuration(item.contentDetails.duration),
        viewCount: formatViewCount(item.statistics.viewCount),
        description: item.snippet.description,
      }));

      setSongs(songsData);
    } catch (err) {
      console.error('Error fetching trending music:', err);
      if (err.response?.status === 403 || err.response?.status === 400) {
        setMockMode(true);
        setError('YouTube API quota exceeded or key invalid. Switched to Demo Mock Mode.');
        setSongs(MOCK_TRENDING_VIDEOS);
      } else {
        setError('Failed to load popular songs. Check connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Search Music Tracks
  const searchSongs = async (query) => {
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    setSearchTerm(query);
    setActiveTab('home');

    // Sync to history
    setSearchHistory((prev) => {
      const filtered = prev.filter((item) => item.toLowerCase() !== query.toLowerCase());
      return [query, ...filtered].slice(0, 10);
    });

    if (mockMode) {
      setTimeout(() => {
        setSongs(getMockSearchResults(query));
        setLoading(false);
      }, 400);
      return;
    }

    try {
      // Fetch matching music clips
      const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
        params: {
          part: 'snippet',
          q: `${query} music`, // Append music keyword to prioritize audio tracks
          type: 'video',
          videoCategoryId: '10',
          maxResults: 15,
          key: API_KEY,
        },
      });

      const videoIds = response.data.items.map((item) => item.id.videoId).join(',');
      if (!videoIds) {
        setSongs([]);
        setLoading(false);
        return;
      }

      // Fetch statistics and ISO duration details
      const statsResponse = await axios.get('https://www.googleapis.com/youtube/v3/videos', {
        params: {
          part: 'snippet,statistics,contentDetails',
          id: videoIds,
          key: API_KEY,
        },
      });

      const songsData = statsResponse.data.items.map((item) => ({
        id: item.id,
        title: item.snippet.title,
        thumbnail: item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default?.url,
        channelTitle: item.snippet.channelTitle,
        publishedAt: item.snippet.publishedAt,
        duration: parseISODuration(item.contentDetails.duration),
        viewCount: formatViewCount(item.statistics.viewCount),
        description: item.snippet.description,
      }));

      setSongs(songsData);
    } catch (err) {
      console.error('Error searching music:', err);
      if (err.response?.status === 403 || err.response?.status === 400) {
        setMockMode(true);
        setError('YouTube API key quota limit exceeded. Running in Demo Mock Mode.');
        setSongs(getMockSearchResults(query));
      } else {
        setError('Failed to query music search index. Check connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Category selection handler
  const handleCategorySelect = (cat) => {
    setCategory(cat);
    if (cat === 'All') {
      fetchTrending();
    } else {
      searchSongs(cat);
    }
  };

  // Song Select action (Starts playing, populates active playlist queue starting at this track)
  const handleSongSelect = (song) => {
    let sourceList = songs;
    if (activeTab === 'liked') sourceList = likedSongs;
    if (activeTab === 'history') sourceList = playHistory;

    // Find song index in current source list
    const foundIndex = sourceList.findIndex((item) => item.id === song.id);

    if (foundIndex >= 0) {
      setQueue(sourceList);
      setCurrentTrackIndex(foundIndex);
    } else {
      // Fallback: overwrite queue with single item
      setQueue([song]);
      setCurrentTrackIndex(0);
    }
    setIsPlaying(true);
  };

  // Skip Playback Tracks
  const handleSkipNext = () => {
    if (queue.length === 0) return;

    if (isShuffled) {
      const randomIndex = Math.floor(Math.random() * queue.length);
      setCurrentTrackIndex(randomIndex);
    } else {
      const nextIndex = currentTrackIndex + 1;
      if (nextIndex < queue.length) {
        setCurrentTrackIndex(nextIndex);
      } else if (isLooping) {
        setCurrentTrackIndex(0); // loop back
      } else {
        setIsPlaying(false); // stop at end
      }
    }
  };

  const handleSkipPrevious = () => {
    if (queue.length === 0) return;

    const prevIndex = currentTrackIndex - 1;
    if (prevIndex >= 0) {
      setCurrentTrackIndex(prevIndex);
    } else {
      setCurrentTrackIndex(queue.length - 1); // wrap back to end
    }
  };

  // Add song to Queue list
  const handleAddToQueue = (song) => {
    setQueue((prev) => {
      // Prevent duplicates in queue
      if (prev.some((item) => item.id === song.id)) return prev;
      return [...prev, song];
    });
    alert(`"${song.title}" added to queue.`);
  };

  // Toggle Like Status
  const handleLikeToggle = (song) => {
    const isLiked = likedSongs.some((item) => item.id === song.id);
    if (isLiked) {
      setLikedSongs((prev) => prev.filter((item) => item.id !== song.id));
    } else {
      setLikedSongs((prev) => [song, ...prev]);
    }
  };

  // Playback Events
  const handleProgress = (progressState) => {
    setPlayedSeconds(progressState.playedSeconds);
  };

  const handleDuration = (dur) => {
    setDurationSeconds(dur);
  };

  const handleSeek = (fraction) => {
    if (playerRef.current) {
      playerRef.current.seekTo(fraction);
      setPlayedSeconds(fraction * durationSeconds);
    }
  };

  // Queue manipulation callbacks
  const handlePlayQueueItem = (idx) => {
    setCurrentTrackIndex(idx);
    setIsPlaying(true);
  };

  const handleRemoveQueueItem = (idx) => {
    setQueue((prev) => {
      const nextQueue = prev.filter((_, i) => i !== idx);
      // Adjust current index mapping
      if (idx === currentTrackIndex) {
        if (nextQueue.length === 0) {
          setActiveTrack(null);
          setCurrentTrackIndex(-1);
          setIsPlaying(false);
        } else {
          setCurrentTrackIndex(Math.min(idx, nextQueue.length - 1));
        }
      } else if (idx < currentTrackIndex) {
        setCurrentTrackIndex(currentTrackIndex - 1);
      }
      return nextQueue;
    });
  };

  const handleClearQueue = () => {
    setQueue([]);
    setCurrentTrackIndex(-1);
    setActiveTrack(null);
    setIsPlaying(false);
  };

  const handleRemoveHistoryQuery = (item) => {
    setSearchHistory((prev) => prev.filter((i) => i !== item));
  };

  return (
    <div className="app">
      {/* Hidden Player Engine */}
      <BackgroundPlayer
        ref={playerRef}
        track={activeTrack}
        isPlaying={isPlaying}
        volume={volume}
        isMuted={isMuted}
        isLooping={isLooping}
        onProgress={handleProgress}
        onDuration={handleDuration}
        onEnded={handleSkipNext}
      />

      {/* Top Glassmorphic Navigation Bar */}
      <header className="header">
        <a href="/" className="logo-container" onClick={(e) => { e.preventDefault(); fetchTrending(); setActiveTab('home'); }}>
          <span className="logo-icon">🎵</span>
          <h1 className="logo-text">Vibe<span>Music</span></h1>
        </a>

        <SearchBar
          onSearch={searchSongs}
          searchHistory={searchHistory}
          onRemoveHistoryItem={handleRemoveHistoryQuery}
        />

        <div className="header-actions">
          <button
            onClick={() => setMockMode(!mockMode)}
            className={`status-badge ${mockMode ? 'api-mock' : 'api-active'}`}
          >
            ● {mockMode ? 'Demo Mock Mode' : 'YouTube API Live'}
          </button>
          
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="btn-icon"
            aria-label="Toggle dark/light mode"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      {/* Main Panel grid containing sidebar and tracks panel */}
      <div className="app-container">
        <aside className="sidebar">
          <div className="nav-section">
            <span className="nav-title">Discover</span>
            <button
              onClick={() => { setActiveTab('home'); }}
              className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
            >
              <span className="nav-icon">🔥</span>
              <span>Trending</span>
            </button>
            <button
              onClick={() => { setActiveTab('liked'); }}
              className={`nav-item ${activeTab === 'liked' ? 'active' : ''}`}
            >
              <span className="nav-icon">❤️</span>
              <span>Liked Songs</span>
            </button>
            <button
              onClick={() => { setActiveTab('history'); }}
              className={`nav-item ${activeTab === 'history' ? 'active' : ''}`}
            >
              <span className="nav-icon">🕒</span>
              <span>Recently Played</span>
            </button>
          </div>

          <div className="nav-section">
            <span className="nav-title">Playback</span>
            <button
              onClick={() => { setActiveTab('now-playing'); }}
              className={`nav-item ${activeTab === 'now-playing' ? 'active' : ''}`}
            >
              <span className="nav-icon">💿</span>
              <span>Now Playing</span>
            </button>
          </div>

          <div className="nav-section history-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="nav-title">Recent searches</span>
              {searchHistory.length > 0 && (
                <button className="clear-btn" onClick={() => setSearchHistory([])}>
                  Clear
                </button>
              )}
            </div>
            {searchHistory.length === 0 ? (
              <p style={{ fontSize: '11px', color: 'var(--text-tertiary)', paddingLeft: '12px' }}>
                No recent searches.
              </p>
            ) : (
              <div className="history-tags">
                {searchHistory.map((item, index) => (
                  <div key={index} className="history-tag">
                    <span onClick={() => searchSongs(item)}>{item}</span>
                    <button
                      className="history-tag-remove"
                      onClick={() => handleRemoveHistoryQuery(item)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        <main className="main-content">
          {activeTab === 'home' && (
            <div className="categories-container">
              {['All', 'Music', 'Gaming', 'Coding', 'Lofi'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleCategorySelect(cat)}
                  className={`category-pill ${category === cat ? 'active' : ''}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          <div className="page-title-section">
            <div>
              <h2 className="page-title">
                {activeTab === 'home' && (searchTerm ? `Search Results for "${searchTerm}"` : 'Trending Music')}
                {activeTab === 'liked' && 'Liked Songs'}
                {activeTab === 'history' && 'Recently Played'}
                {activeTab === 'now-playing' && 'Player Console'}
              </h2>
              <p className="page-subtitle">
                {activeTab === 'home' && `${songs.length} audio tracks loaded`}
                {activeTab === 'liked' && `${likedSongs.length} songs saved`}
                {activeTab === 'history' && `${playHistory.length} songs played`}
                {activeTab === 'now-playing' && (activeTrack ? `Playing "${activeTrack.title}"` : 'Idle')}
              </p>
            </div>
          </div>

          {error && (
            <div className="info-box error-container">
              <div className="info-icon">⚠️</div>
              <h2>YouTube API Status</h2>
              <p>{error}</p>
              {mockMode === false && (
                <button onClick={() => setMockMode(true)}>
                  Run Demo Mock Mode
                </button>
              )}
            </div>
          )}

          <div className="content-layout">
            {activeTab === 'now-playing' ? (
              <NowPlaying
                track={activeTrack}
                isPlaying={isPlaying}
                queue={queue}
                onPlayQueueItem={handlePlayQueueItem}
                onRemoveQueueItem={handleRemoveQueueItem}
                onClearQueue={handleClearQueue}
              />
            ) : (
              <div>
                {activeTab === 'liked' && likedSongs.length === 0 && (
                  <div className="info-box">
                    <div className="info-icon">❤️</div>
                    <h2>Your liked songs will appear here</h2>
                    <p>Click the heart icon on any song list row to add it to your favorites.</p>
                  </div>
                )}

                {activeTab === 'history' && playHistory.length === 0 && (
                  <div className="info-box">
                    <div className="info-icon">🕒</div>
                    <h2>No listening history</h2>
                    <p>Tracks you listen to will accumulate here as you play them.</p>
                  </div>
                )}

                {((activeTab === 'home' && songs.length > 0) ||
                  (activeTab === 'liked' && likedSongs.length > 0) ||
                  (activeTab === 'history' && playHistory.length > 0)) && (
                  <SongList
                    songs={
                      activeTab === 'liked' ? likedSongs :
                      activeTab === 'history' ? playHistory :
                      songs
                    }
                    onSelectSong={handleSongSelect}
                    activeSongId={activeTrack?.id}
                    onAddToQueue={handleAddToQueue}
                    onLikeToggle={handleLikeToggle}
                    likedSongIds={likedSongs.map((s) => s.id)}
                    loading={loading}
                  />
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Persistent Audio Bottom Player */}
      <MusicControls
        track={activeTrack}
        isPlaying={isPlaying}
        onPlayPauseToggle={() => setIsPlaying(!isPlaying)}
        onSkipNext={handleSkipNext}
        onSkipPrevious={handleSkipPrevious}
        onSeek={handleSeek}
        onVolumeChange={(val) => setVolume(val)}
        volume={volume}
        isMuted={isMuted}
        onMuteToggle={() => setIsMuted(!isMuted)}
        isLooping={isLooping}
        onLoopToggle={() => setIsLooping(!isLooping)}
        isShuffled={isShuffled}
        onShuffleToggle={() => setIsShuffled(!isShuffled)}
        playedSeconds={playedSeconds}
        durationSeconds={durationSeconds}
        isLiked={activeTrack && likedSongs.some((s) => s.id === activeTrack.id)}
        onLikeToggle={handleLikeToggle}
        showQueue={activeTab === 'now-playing'}
        onQueueToggle={() => setActiveTab(activeTab === 'now-playing' ? 'home' : 'now-playing')}
      />
    </div>
  );
}

export default App;
