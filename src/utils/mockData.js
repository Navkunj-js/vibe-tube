// High-quality mock music data for testing, development, and API limits.
export const MOCK_TRENDING_VIDEOS = [
  {
    id: 'dQw4w9WgXcQ',
    title: 'Never Gonna Give You Up',
    thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg',
    channelTitle: 'Rick Astley',
    publishedAt: '2009-10-25T00:00:00Z',
    duration: '3:33',
    viewCount: '1.4B',
    description: 'Pop'
  },
  {
    id: 'jfKfPfyJRdk',
    title: 'Lofi Study Beats - Music for Coding & Relaxing',
    thumbnail: 'https://img.youtube.com/vi/jfKfPfyJRdk/mqdefault.jpg',
    channelTitle: 'Lofi Girl',
    publishedAt: '2025-05-01T00:00:00Z',
    duration: '24:00',
    viewCount: '12.5M',
    description: 'Lofi'
  },
  {
    id: 'tgbNymZ7vqY',
    title: 'Under Pressure (Chill Cover)',
    thumbnail: 'https://img.youtube.com/vi/tgbNymZ7vqY/mqdefault.jpg',
    channelTitle: 'The Muppets Band',
    publishedAt: '2023-11-15T18:00:00Z',
    duration: '4:15',
    viewCount: '4.8M',
    description: 'Rock'
  },
  {
    id: '4xDzrJKXOOY',
    title: 'Synthwave Radio - Chill Retro Beats',
    thumbnail: 'https://img.youtube.com/vi/4xDzrJKXOOY/mqdefault.jpg',
    channelTitle: 'Retro Odyssey',
    publishedAt: '2026-01-10T12:00:00Z',
    duration: '15:20',
    viewCount: '840K',
    description: 'Synthwave'
  },
  {
    id: 'fWvP2CqfQJk',
    title: 'Deep Space Ambience for Studying & Focus',
    thumbnail: 'https://img.youtube.com/vi/fWvP2CqfQJk/mqdefault.jpg',
    channelTitle: 'Cosmos Chill',
    publishedAt: '2025-08-22T08:00:00Z',
    duration: '20:10',
    viewCount: '1.2M',
    description: 'Ambient'
  },
  {
    id: '3JZ_D3ELwOQ',
    title: 'Acoustic Guitar - Peaceful Instrumental',
    thumbnail: 'https://img.youtube.com/vi/3JZ_D3ELwOQ/mqdefault.jpg',
    channelTitle: 'Guitar Relax',
    publishedAt: '2025-12-05T09:00:00Z',
    duration: '12:05',
    viewCount: '1.9M',
    description: 'Acoustic'
  }
];

export const MOCK_CATEGORIES = {
  coding: [
    {
      id: 'jfKfPfyJRdk',
      title: 'Lofi Study Beats - Music for Coding & Relaxing',
      thumbnail: 'https://img.youtube.com/vi/jfKfPfyJRdk/mqdefault.jpg',
      channelTitle: 'Lofi Girl',
      publishedAt: '2025-05-01T00:00:00Z',
      duration: '24:00',
      viewCount: '12.5M',
      description: 'Lofi'
    },
    {
      id: '4xDzrJKXOOY',
      title: 'Synthwave Radio - Chill Retro Beats',
      thumbnail: 'https://img.youtube.com/vi/4xDzrJKXOOY/mqdefault.jpg',
      channelTitle: 'Retro Odyssey',
      publishedAt: '2026-01-10T12:00:00Z',
      duration: '15:20',
      viewCount: '840K',
      description: 'Synthwave'
    }
  ],
  music: [
    {
      id: 'dQw4w9WgXcQ',
      title: 'Never Gonna Give You Up',
      thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg',
      channelTitle: 'Rick Astley',
      publishedAt: '2009-10-25T00:00:00Z',
      duration: '3:33',
      viewCount: '1.4B',
      description: 'Pop'
    },
    {
      id: 'tgbNymZ7vqY',
      title: 'Under Pressure (Chill Cover)',
      thumbnail: 'https://img.youtube.com/vi/tgbNymZ7vqY/mqdefault.jpg',
      channelTitle: 'The Muppets Band',
      publishedAt: '2023-11-15T18:00:00Z',
      duration: '4:15',
      viewCount: '4.8M',
      description: 'Rock'
    }
  ],
  gaming: [
    {
      id: 'tgbNymZ7vqY',
      title: 'Under Pressure (Chill Cover)',
      thumbnail: 'https://img.youtube.com/vi/tgbNymZ7vqY/mqdefault.jpg',
      channelTitle: 'The Muppets Band',
      publishedAt: '2023-11-15T18:00:00Z',
      duration: '4:15',
      viewCount: '4.8M',
      description: 'Rock'
    }
  ],
  lofi: [
    {
      id: 'jfKfPfyJRdk',
      title: 'Lofi Study Beats - Music for Coding & Relaxing',
      thumbnail: 'https://img.youtube.com/vi/jfKfPfyJRdk/mqdefault.jpg',
      channelTitle: 'Lofi Girl',
      publishedAt: '2025-05-01T00:00:00Z',
      duration: '24:00',
      viewCount: '12.5M',
      description: 'Lofi'
    }
  ]
};

export const getMockSearchResults = (query) => {
  const cleanQuery = query.toLowerCase().trim();
  if (!cleanQuery) return MOCK_TRENDING_VIDEOS;

  if (MOCK_CATEGORIES[cleanQuery]) {
    return MOCK_CATEGORIES[cleanQuery];
  }

  const filtered = MOCK_TRENDING_VIDEOS.filter(
    (video) =>
      video.title.toLowerCase().includes(cleanQuery) ||
      video.channelTitle.toLowerCase().includes(cleanQuery)
  );

  if (filtered.length === 0) {
    return MOCK_TRENDING_VIDEOS.slice(0, 3).map((video, idx) => ({
      ...video,
      title: `[Mock Audio] ${query} - Song Remix ${idx + 1}`,
      id: video.id + idx
    }));
  }

  return filtered;
};
