# Video to MP3 Converter

A simple web application that converts video files to high-quality MP3 audio files.

## Features

- Clean, user-friendly interface
- Supports multiple video formats (MP4, AVI, MOV, WebM, 3GP)
- High-quality MP3 output (192kbps)
- Download button for converted files
- Automatic cleanup of files after 1 hour
- Maximum upload size: 500MB

## Local Setup

### Prerequisites
- Node.js (v14 or higher)
- FFmpeg

### Installation

1. Clone the repository:
```bash
git clone https://github.com/kashmoney1192/mp3.git
cd mp3
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

4. Open your browser and go to `http://localhost:3000`

## Deployment

### Option 1: Railway (Recommended)

1. Sign up at [railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your `mp3` repository
4. Railway will automatically detect the Dockerfile and deploy
5. Your app will be live in minutes!

**Railway Free Tier:**
- $5/month free credit
- Enough to run this app for months

### Option 2: Render

1. Sign up at [render.com](https://render.com)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Select the `mp3` repository
5. Set build command: `npm install`
6. Set start command: `node server.js`
7. Deploy!

**Render Free Tier:**
- Limited to 0.5GB RAM (may be tight for large videos)

### Option 3: Fly.io

1. Sign up at [fly.io](https://fly.io)
2. Install Fly CLI
3. Run: `flyctl auth login`
4. Run: `flyctl launch` in your project directory
5. Deploy with: `flyctl deploy`

### Option 4: Docker (Any Cloud Provider)

You can use the included `Dockerfile` to deploy on any cloud platform that supports Docker:
- AWS (ECR + ECS)
- Google Cloud Run
- Azure Container Instances
- DigitalOcean App Platform

Build and push:
```bash
docker build -t mp3-converter .
docker tag mp3-converter <your-registry>/mp3-converter
docker push <your-registry>/mp3-converter
```

## API Endpoints

### POST `/convert`
Upload a video file and convert to MP3.

**Request:**
- Form data with `video` file field

**Response:**
```json
{
  "success": true,
  "downloadId": "1763170019112-617808337",
  "filename": "video.mp3"
}
```

### GET `/download/:id`
Download the converted MP3 file.

## File Structure

```
mp3/
├── server.js           # Express server
├── package.json        # Dependencies
├── Dockerfile          # Docker configuration
├── Procfile           # Deployment configuration
├── public/
│   ├── index.html     # UI
│   ├── script.js      # Frontend logic
│   └── styles.css     # Styling
└── README.md          # This file
```

## Technologies Used

- **Backend:** Node.js, Express.js
- **File Upload:** Multer
- **Audio Conversion:** FFmpeg
- **Frontend:** HTML, CSS, JavaScript

## Environment Variables

Optional environment variables:

```env
PORT=3000                    # Server port (default: 3000)
NODE_ENV=production         # Production mode
```

## Troubleshooting

### FFmpeg not found
Make sure FFmpeg is installed:
```bash
# macOS
brew install ffmpeg

# Ubuntu/Debian
sudo apt-get install ffmpeg

# Windows
choco install ffmpeg
```

### Large file uploads timing out
Increase the timeout in `server.js` if needed.

### Storage issues
The app uses temporary storage in `uploads/` and `converted/` directories. Ensure your hosting platform has sufficient disk space.

## License

MIT

## Support

For issues or questions, visit the repository: https://github.com/kashmoney1192/mp3
