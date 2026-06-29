# YouTube API React App

A simple YouTube search app built with React that allows you to search for videos and play them directly in the browser.

## Features

- **Search YouTube Videos**: Search for videos using the YouTube Data API
- **Video Player**: Watch videos directly in the app using react-player
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Clean UI**: Designed similar to YouTube's interface

## Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)
- A YouTube Data API key

## Getting Started

### 1. Get a YouTube API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable the YouTube Data API v3
4. Create an API key (credentials)
5. Copy the API key

### 2. Configure the API Key

Open `src/App.js` and replace `YOUR_YOUTUBE_API_KEY` with your actual API key:

```javascript
const API_KEY = 'your-actual-api-key-here';
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm start
```

The app will open in your browser at `http://localhost:3000`

## Usage

1. Enter a search term in the search box (e.g., "React tutorials", "JavaScript")
2. Press Enter or click the Search button
3. Videos will appear in the grid on the right
4. Click on any video to play it in the main player
5. Use the player controls to pause, play, and adjust volume

## Project Structure

```
src/
├── components/
│   ├── SearchBar.js      # Search input component
│   ├── SearchBar.css     # Search bar styles
│   ├── VideoPlayer.js    # YouTube video player
│   ├── VideoPlayer.css   # Player styles
│   ├── VideoGrid.js      # Grid of video results
│   └── VideoGrid.css     # Grid styles
├── App.js               # Main application component
├── App.css              # Application styles
├── index.js             # React entry point
├── index.css            # Global styles
└── public/
    └── index.html       # HTML template
```

## Technologies Used

- **React** - UI library
- **Axios** - HTTP client for API requests
- **React Player** - YouTube video player component
- **CSS3** - Styling and layout

## Notes

- The app uses the free tier of YouTube Data API, which has a daily quota of 10,000 units
- Each search uses approximately 100 units
- The API key should be kept private; do not commit it to version control
- For production, consider using a backend server to handle API requests

## Troubleshooting

**"API quota exceeded or invalid API key"**
- Verify your API key is correct
- Check if you've exceeded your daily quota
- Create a new API key if needed

**"No videos found"**
- Try a different search term
- Check your internet connection

**Player not working**
- Verify react-player is installed
- Check if the video ID is valid

## Available Scripts

- `npm start` - Run the app in development mode
- `npm build` - Build the app for production
- `npm test` - Run tests

## License

This project is open source and available under the MIT License.

## Support

For issues with the YouTube API, visit [YouTube API Documentation](https://developers.google.com/youtube/v3)
