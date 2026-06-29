import React from 'react';
import ReactPlayer from 'react-player';

const BackgroundPlayer = React.forwardRef(({
  track,
  isPlaying,
  volume = 0.8,
  isMuted = false,
  isLooping = false,
  onProgress,
  onDuration,
  onEnded,
}, ref) => {
  if (!track) return null;
  const videoUrl = `https://www.youtube.com/watch?v=${track.id}`;

  return (
    <div className="hidden-player-container">
      <ReactPlayer
        ref={ref}
        url={videoUrl}
        playing={isPlaying}
        volume={volume}
        muted={isMuted}
        loop={isLooping}
        onProgress={onProgress}
        onDuration={onDuration}
        onEnded={onEnded}
        width="100%"
        height="100%"
        config={{
          youtube: {
            playerVars: {
              autoplay: 1,
              controls: 0,
              disablekb: 1,
              fs: 0,
              modestbranding: 1,
              rel: 0,
              iv_load_policy: 3
            }
          }
        }}
      />
    </div>
  );
});

export default BackgroundPlayer;
