import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Music, Sun, Moon, Flame, Heart, History, Disc, X, AlertTriangle, ListMusic, ListPlus, Maximize2, Plus, Download } from 'lucide-react';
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
  const [activeTab, setActiveTab] = useState('home'); // home, history, liked, now-playing, playlist-*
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

  // Custom Playlists & Comments & Video Mode states
  const [playlists, setPlaylists] = useState(() => {
    const saved = localStorage.getItem('playlists');
    return saved ? JSON.parse(saved) : [
      { name: 'My Chill Beats', songs: MOCK_TRENDING_VIDEOS.slice(0, 3) }
    ];
  });
  const [commentsMap, setCommentsMap] = useState(() => {
    const saved = localStorage.getItem('comments_map');
    return saved ? JSON.parse(saved) : {};
  });
  const [searchDuration, setSearchDuration] = useState('any'); // any, short, medium, long
  const [searchSort, setSearchSort] = useState('relevance'); // relevance, viewCount, date, rating
  const [recommendations, setRecommendations] = useState([]);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [playlistModalSong, setPlaylistModalSong] = useState(null);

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

  useEffect(() => {
    localStorage.setItem('playlists', JSON.stringify(playlists));
  }, [playlists]);

  useEffect(() => {
    localStorage.setItem('comments_map', JSON.stringify(commentsMap));
  }, [commentsMap]);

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

  // Helper: Parse Duration
  const parseDurationToSeconds = (durStr) => {
    if (!durStr) return 0;
    const parts = durStr.split(':').map(Number);
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    return parts[0] || 0;
  };

  // Search Music Tracks
  const searchSongs = async (query, durationOverride, sortOverride) => {
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    setSearchTerm(query);
    setActiveTab('home');

    const durationFilter = durationOverride !== undefined ? durationOverride : searchDuration;
    const sortFilter = sortOverride !== undefined ? sortOverride : searchSort;

    // Sync to history
    setSearchHistory((prev) => {
      const filtered = prev.filter((item) => item.toLowerCase() !== query.toLowerCase());
      return [query, ...filtered].slice(0, 10);
    });

    if (mockMode) {
      setTimeout(() => {
        let mockResults = getMockSearchResults(query);
        
        // Filter by duration in mock mode
        if (durationFilter === 'short') {
          mockResults = mockResults.filter((s) => parseDurationToSeconds(s.duration) < 240);
        } else if (durationFilter === 'medium') {
          mockResults = mockResults.filter((s) => {
            const secs = parseDurationToSeconds(s.duration);
            return secs >= 240 && secs <= 1200;
          });
        } else if (durationFilter === 'long') {
          mockResults = mockResults.filter((s) => parseDurationToSeconds(s.duration) > 1200);
        }

        // Sort in mock mode
        if (sortFilter === 'viewCount') {
          const parseViews = (viewsStr) => {
            if (!viewsStr) return 0;
            const multiplier = viewsStr.endsWith('M') ? 1000000 : viewsStr.endsWith('K') ? 1000 : 1;
            return parseFloat(viewsStr) * multiplier;
          };
          mockResults.sort((a, b) => parseViews(b.viewCount) - parseViews(a.viewCount));
        } else if (sortFilter === 'date') {
          mockResults.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
        }
        
        setSongs(mockResults);
        setLoading(false);
      }, 400);
      return;
    }

    try {
      // Fetch matching music clips
      const queryParams = {
        part: 'snippet',
        q: `${query} music`, // Append music keyword to prioritize audio tracks
        type: 'video',
        videoCategoryId: '10',
        maxResults: 15,
        key: API_KEY,
      };

      if (durationFilter !== 'any') {
        queryParams.videoDuration = durationFilter;
      }
      if (sortFilter !== 'relevance') {
        queryParams.order = sortFilter;
      }

      const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
        params: queryParams,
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



  // COMMENTS SYSTEM HELPERS
  const getCommentsForSong = (songId) => {
    if (commentsMap[songId]) return commentsMap[songId];
    return [
      { author: 'MelodySeeker', text: 'This production quality here is top-notch. Added to my favorites!', date: '2 days ago' },
      { author: 'AcousticSoul', text: 'Perfect tune for studying or relaxing. Thanks for compiling this.', date: '1 week ago' },
      { author: 'VibeStation', text: 'An absolute masterpiece! Loop button is active.', date: '2 weeks ago' }
    ];
  };

  const handleAddComment = (songId, text) => {
    if (!text.trim()) return;
    const newComment = {
      author: 'You',
      text: text.trim(),
      date: 'Just now'
    };
    setCommentsMap((prev) => {
      const existing = prev[songId] || [
        { author: 'MelodySeeker', text: 'This production quality here is top-notch. Added to my favorites!', date: '2 days ago' },
        { author: 'AcousticSoul', text: 'Perfect tune for studying or relaxing. Thanks for compiling this.', date: '1 week ago' },
        { author: 'VibeStation', text: 'An absolute masterpiece! Loop button is active.', date: '2 weeks ago' }
      ];
      return {
        ...prev,
        [songId]: [newComment, ...existing]
      };
    });
  };

  // RECOMMENDATIONS ENGINE
  useEffect(() => {
    if (activeTrack) {
      fetchRecommendations(activeTrack);
    }
  }, [activeTrack, mockMode]);

  const fetchRecommendations = async (track) => {
    const cleanTitle = track.title
      .replace(/[^\w\s]/gi, '')
      .split(' ')
      .slice(0, 3)
      .join(' ');

    if (mockMode) {
      const filtered = MOCK_TRENDING_VIDEOS.filter((v) => v.id !== track.id);
      setRecommendations(filtered.slice(0, 5));
      return;
    }

    try {
      const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
        params: {
          part: 'snippet',
          q: `${cleanTitle} music`,
          type: 'video',
          videoCategoryId: '10',
          maxResults: 5,
          key: API_KEY,
        },
      });

      const videoIds = response.data.items.map((item) => item.id.videoId).join(',');
      if (!videoIds) {
        setRecommendations([]);
        return;
      }

      const statsResponse = await axios.get('https://www.googleapis.com/youtube/v3/videos', {
        params: {
          part: 'snippet,statistics,contentDetails',
          id: videoIds,
          key: API_KEY,
        },
      });

      const recs = statsResponse.data.items.map((item) => ({
        id: item.id,
        title: item.snippet.title,
        thumbnail: item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default?.url,
        channelTitle: item.snippet.channelTitle,
        publishedAt: item.snippet.publishedAt,
        duration: parseISODuration(item.contentDetails.duration),
        viewCount: formatViewCount(item.statistics.viewCount),
        description: item.snippet.description,
      }));

      setRecommendations(recs);
    } catch (err) {
      console.error('Error fetching recommendations:', err);
      const filtered = MOCK_TRENDING_VIDEOS.filter((v) => v.id !== track.id);
      setRecommendations(filtered.slice(0, 5));
    }
  };

  const handlePlayRecommended = (song) => {
    setQueue((prev) => {
      const nextQueue = [...prev];
      const currentIdx = currentTrackIndex;
      const existingIdx = nextQueue.findIndex((s) => s.id === song.id);
      if (existingIdx >= 0) {
        setCurrentTrackIndex(existingIdx);
      } else {
        nextQueue.splice(currentIdx + 1, 0, song);
        setCurrentTrackIndex(currentIdx + 1);
      }
      return nextQueue;
    });
    setIsPlaying(true);
  };

  // PLAYLIST MANAGEMENT HELPERS
  const handleCreatePlaylist = (name, initialSong = null) => {
    if (playlists.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
      alert('Playlist with this name already exists.');
      return;
    }
    const newPlaylist = {
      name,
      songs: initialSong ? [initialSong] : []
    };
    setPlaylists((prev) => [...prev, newPlaylist]);
    if (initialSong) {
      alert(`"${initialSong.title}" added to new playlist "${name}".`);
    } else {
      alert(`Playlist "${name}" created.`);
    }
  };

  const handleCreatePlaylistPrompt = () => {
    const name = prompt('Enter new playlist name:');
    if (name && name.trim()) {
      handleCreatePlaylist(name.trim());
    }
  };

  const handleAddSongToPlaylist = (playlistName, song) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.name === playlistName) {
          if (pl.songs.some((s) => s.id === song.id)) {
            alert(`"${song.title}" is already in playlist "${playlistName}".`);
            return pl;
          }
          alert(`"${song.title}" added to playlist "${playlistName}".`);
          return { ...pl, songs: [...pl.songs, song] };
        }
        return pl;
      })
    );
  };

  const handleRemoveFromPlaylist = (playlistName, song) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.name === playlistName) {
          return { ...pl, songs: pl.songs.filter((s) => s.id !== song.id) };
        }
        return pl;
      })
    );
  };

  const handleDeletePlaylist = (playlistName) => {
    if (window.confirm(`Are you sure you want to delete the playlist "${playlistName}"?`)) {
      setPlaylists((prev) => prev.filter((p) => p.name !== playlistName));
      setActiveTab('home');
    }
  };

  const handleAddToPlaylist = (song) => {
    setPlaylistModalSong(song);
  };

  // Listen for PWA installation prompts
  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } else {
      alert('To install this app on iOS Safari: tap the Share button and select "Add to Home Screen". On other browsers, check your menu for "Install App" or "Add to Home Screen".');
    }
  };

  // HTML5 Media Session API Integration for mobile OS background / lockscreen control
  useEffect(() => {
    if ('mediaSession' in navigator && activeTrack) {
      // Decode HTML entities if any in title
      const txt = document.createElement('textarea');
      txt.innerHTML = activeTrack.title;
      const cleanTitle = txt.value;

      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: cleanTitle,
        artist: activeTrack.channelTitle || 'VibeMusic',
        artwork: [
          { src: activeTrack.thumbnail, sizes: '96x96', type: 'image/png' },
          { src: activeTrack.thumbnail, sizes: '128x128', type: 'image/png' },
          { src: activeTrack.thumbnail, sizes: '192x192', type: 'image/png' },
          { src: activeTrack.thumbnail, sizes: '256x256', type: 'image/png' },
          { src: activeTrack.thumbnail, sizes: '384x384', type: 'image/png' },
          { src: activeTrack.thumbnail, sizes: '512x512', type: 'image/png' },
        ]
      });
    }
  }, [activeTrack]);

  useEffect(() => {
    if ('mediaSession' in navigator) {
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    }
  }, [isPlaying]);

  useEffect(() => {
    if ('mediaSession' in navigator && queue.length > 0) {
      navigator.mediaSession.setActionHandler('play', () => setIsPlaying(true));
      navigator.mediaSession.setActionHandler('pause', () => setIsPlaying(false));
      navigator.mediaSession.setActionHandler('previoustrack', handleSkipPrevious);
      navigator.mediaSession.setActionHandler('nexttrack', handleSkipNext);
    }
    return () => {
      if ('mediaSession' in navigator) {
        navigator.mediaSession.setActionHandler('play', null);
        navigator.mediaSession.setActionHandler('pause', null);
        navigator.mediaSession.setActionHandler('previoustrack', null);
        navigator.mediaSession.setActionHandler('nexttrack', null);
      }
    };
  }, [queue, currentTrackIndex]);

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
          <span className="logo-icon"><Music size={24} className="logo-icon-svg" /></span>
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
            <span className="status-dot">●</span>
            <span className="status-text">{mockMode ? 'Demo Mock Mode' : 'YouTube API Live'}</span>
          </button>
          
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="btn-icon"
            aria-label="Toggle dark/light mode"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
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
              <span className="nav-icon"><Flame size={18} /></span>
              <span>Trending</span>
            </button>
            <button
              onClick={() => { setActiveTab('liked'); }}
              className={`nav-item ${activeTab === 'liked' ? 'active' : ''}`}
            >
              <span className="nav-icon"><Heart size={18} /></span>
              <span>Liked Songs</span>
            </button>
            <button
              onClick={() => { setActiveTab('history'); }}
              className={`nav-item ${activeTab === 'history' ? 'active' : ''}`}
            >
              <span className="nav-icon"><History size={18} /></span>
              <span>Recently Played</span>
            </button>
          </div>

          <div className="nav-section">
            <span className="nav-title">Playback</span>
            <button
              onClick={() => { setActiveTab('now-playing'); }}
              className={`nav-item ${activeTab === 'now-playing' ? 'active' : ''}`}
            >
              <span className="nav-icon"><Disc size={18} className={isPlaying ? "spin-slow" : ""} /></span>
              <span>Now Playing</span>
            </button>
          </div>

          {/* Custom Playlists sidebar section */}
          <div className="nav-section playlists-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingRight: '8px' }}>
              <span className="nav-title">Playlists</span>
              <button 
                className="clear-btn" 
                onClick={handleCreatePlaylistPrompt}
                title="Create Playlist"
                style={{ padding: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              >
                <Plus size={14} />
              </button>
            </div>
            {playlists.length === 0 ? (
              <p style={{ fontSize: '11px', color: 'var(--text-tertiary)', paddingLeft: '12px' }}>
                No playlists.
              </p>
            ) : (
              playlists.map((pl) => (
                <button
                  key={pl.name}
                  onClick={() => {
                    setActiveTab(`playlist-${pl.name}`);
                  }}
                  className={`nav-item ${activeTab === `playlist-${pl.name}` ? 'active' : ''}`}
                  style={{ display: 'flex', alignItems: 'center', gap: '12px' }}
                >
                  <span className="nav-icon"><ListMusic size={16} /></span>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {pl.name}
                  </span>
                </button>
              ))
            )}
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
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <X size={10} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* PWA Install Button */}
          <div className="nav-section install-section" style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid var(--border-color)' }}>
            <button
              className="btn-install-app"
              onClick={handleInstallApp}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                padding: '12px',
                backgroundColor: 'var(--accent-red)',
                color: 'white',
                border: 'none',
                borderRadius: 'var(--border-radius-md)',
                fontWeight: '700',
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'var(--transition-fast)',
                boxShadow: '0 4px 12px rgba(255, 59, 48, 0.3)'
              }}
            >
              <Download size={16} />
              <span>Install VibeMusic App</span>
            </button>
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

          {/* Search Advanced Filters */}
          {activeTab === 'home' && searchTerm && (
            <div className="search-filters-bar">
              <div className="filter-group">
                <span className="filter-label">Duration:</span>
                <select
                  value={searchDuration}
                  onChange={(e) => {
                    setSearchDuration(e.target.value);
                    searchSongs(searchTerm, e.target.value, searchSort);
                  }}
                  className="filter-select"
                >
                  <option value="any">Any Duration</option>
                  <option value="short">Short (&lt; 4 mins)</option>
                  <option value="medium">Medium (4 - 20 mins)</option>
                  <option value="long">Long (&gt; 20 mins)</option>
                </select>
              </div>
              <div className="filter-group">
                <span className="filter-label">Sort By:</span>
                <select
                  value={searchSort}
                  onChange={(e) => {
                    setSearchSort(e.target.value);
                    searchSongs(searchTerm, searchDuration, e.target.value);
                  }}
                  className="filter-select"
                >
                  <option value="relevance">Relevance</option>
                  <option value="viewCount">Views</option>
                  <option value="date">Upload Date</option>
                  <option value="rating">Rating</option>
                </select>
              </div>
            </div>
          )}

          <div className="page-title-section">
            <div>
              <h2 className="page-title">
                {activeTab === 'home' && (searchTerm ? `Search Results for "${searchTerm}"` : 'Trending Music')}
                {activeTab === 'liked' && 'Liked Songs'}
                {activeTab === 'history' && 'Recently Played'}
                {activeTab === 'now-playing' && 'Player Console'}
                {activeTab.startsWith('playlist-') && activeTab.substring(9)}
              </h2>
              <p className="page-subtitle">
                {activeTab === 'home' && `${songs.length} audio tracks loaded`}
                {activeTab === 'liked' && `${likedSongs.length} songs saved`}
                {activeTab === 'history' && `${playHistory.length} songs played`}
                {activeTab === 'now-playing' && (activeTrack ? `Playing "${activeTrack.title}"` : 'Idle')}
                {activeTab.startsWith('playlist-') && `${playlists.find(p => `playlist-${p.name}` === activeTab)?.songs.length || 0} songs`}
              </p>
            </div>

            {activeTab.startsWith('playlist-') && (
              <div className="playlist-actions" style={{ display: 'flex', gap: '8px' }}>
                <button
                  className="btn-song-action"
                  onClick={() => {
                    const pl = playlists.find(p => `playlist-${p.name}` === activeTab);
                    if (pl && pl.songs.length > 0) {
                      setQueue(pl.songs);
                      setCurrentTrackIndex(0);
                      setIsPlaying(true);
                    } else {
                      alert('Playlist is empty.');
                    }
                  }}
                  style={{ backgroundColor: 'var(--accent-red)', color: 'white', border: '1px solid var(--accent-red)' }}
                >
                  Play All
                </button>
                <button
                  className="btn-song-action"
                  onClick={() => handleDeletePlaylist(activeTab.substring(9))}
                  style={{ color: 'var(--accent-red)', border: '1px solid var(--border-color)' }}
                >
                  Delete Playlist
                </button>
              </div>
            )}
          </div>

          {error && (
            <div className="info-box error-container">
              <div className="info-icon"><AlertTriangle size={36} /></div>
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
                comments={activeTrack ? getCommentsForSong(activeTrack.id) : []}
                onAddComment={handleAddComment}
                recommendations={recommendations}
                onPlayRecommended={handlePlayRecommended}
              />
            ) : (
              <div>
                {activeTab === 'liked' && likedSongs.length === 0 && (
                  <div className="info-box">
                    <div className="info-icon"><Heart size={44} /></div>
                    <h2>Your liked songs will appear here</h2>
                    <p>Click the heart icon on any song list row to add it to your favorites.</p>
                  </div>
                )}

                {activeTab === 'history' && playHistory.length === 0 && (
                  <div className="info-box">
                    <div className="info-icon"><History size={44} /></div>
                    <h2>No listening history</h2>
                    <p>Tracks you listen to will accumulate here as you play them.</p>
                  </div>
                )}

                {activeTab.startsWith('playlist-') && (playlists.find(p => `playlist-${p.name}` === activeTab)?.songs.length === 0) && (
                  <div className="info-box">
                    <div className="info-icon"><ListMusic size={44} /></div>
                    <h2>Playlist is empty</h2>
                    <p>Search for songs and add them to this playlist using the "+" button.</p>
                  </div>
                )}

                {((activeTab === 'home' && songs.length > 0) ||
                  (activeTab === 'liked' && likedSongs.length > 0) ||
                  (activeTab === 'history' && playHistory.length > 0) ||
                  (activeTab.startsWith('playlist-') && (playlists.find(p => `playlist-${p.name}` === activeTab)?.songs.length > 0))) && (
                  <SongList
                    songs={
                      activeTab === 'liked' ? likedSongs :
                      activeTab === 'history' ? playHistory :
                      activeTab.startsWith('playlist-') ? (playlists.find(p => `playlist-${p.name}` === activeTab)?.songs || []) :
                      songs
                    }
                    onSelectSong={handleSongSelect}
                    activeSongId={activeTrack?.id}
                    onAddToQueue={handleAddToQueue}
                    onLikeToggle={handleLikeToggle}
                    likedSongIds={likedSongs.map((s) => s.id)}
                    loading={loading}
                    onAddToPlaylist={handleAddToPlaylist}
                    onRemoveFromPlaylist={activeTab.startsWith('playlist-') ? (song) => handleRemoveFromPlaylist(activeTab.substring(9), song) : null}
                  />
                )}
              </div>
            )}
          </div>
        </main>
      </div>



      {/* Add Song to Playlist Select Modal */}
      {playlistModalSong && (
        <div className="playlist-modal-overlay" onClick={() => setPlaylistModalSong(null)}>
          <div className="playlist-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="playlist-modal-header">
              <h3>Add to Playlist</h3>
              <button className="close-modal-btn" onClick={() => setPlaylistModalSong(null)} style={{ display: 'flex', alignItems: 'center' }}>
                <X size={16} />
              </button>
            </div>
            <div className="playlist-modal-list">
              {playlists.map((pl) => (
                <button
                  key={pl.name}
                  className="playlist-modal-item"
                  onClick={() => {
                    handleAddSongToPlaylist(pl.name, playlistModalSong);
                    setPlaylistModalSong(null);
                  }}
                >
                  <ListMusic size={14} />
                  <span>{pl.name}</span>
                </button>
              ))}
            </div>
            <div className="playlist-modal-footer">
              <button
                className="btn-create-playlist-modal"
                onClick={() => {
                  const name = prompt('Enter playlist name:');
                  if (name && name.trim()) {
                    handleCreatePlaylist(name.trim(), playlistModalSong);
                    setPlaylistModalSong(null);
                  }
                }}
              >
                + Create New Playlist
              </button>
            </div>
          </div>
        </div>
      )}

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
