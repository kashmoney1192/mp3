const express = require('express');
const multer = require('multer');
const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.static('public'));
app.use(express.json());

// Configure upload directory
const uploadDir = path.join(__dirname, 'uploads');
const outputDir = path.join(__dirname, 'converted');

// Create directories if they don't exist
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'video-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB limit
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['video/mp4', 'video/mpeg', 'video/quicktime', 'video/x-msvideo', 'video/webm', 'video/3gpp'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Please upload a video file.'), false);
    }
  }
});

// Route to serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Store download links in memory (file ID -> file info)
const downloadLinks = {};

// Route to handle video upload and conversion
app.post('/convert', upload.single('video'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const videoPath = req.file.path;
  const originalName = path.basename(req.file.originalname, path.extname(req.file.originalname));
  const downloadId = Date.now() + '-' + Math.round(Math.random() * 1E9);
  const mp3Path = path.join(outputDir, downloadId + '.mp3');

  // Convert video to MP3
  ffmpeg(videoPath)
    .toFormat('mp3')
    .audioCodec('libmp3lame')
    .audioBitrate('192k')
    .audioChannels(2)
    .audioFrequency(44100)
    .on('progress', (progress) => {
      console.log(`Processing: ${Math.floor(progress.percent)}% done`);
    })
    .on('error', (err) => {
      console.error('Conversion error:', err);
      fs.unlink(videoPath, (unlinkErr) => {
        if (unlinkErr) console.error('Failed to delete upload:', unlinkErr);
      });
      res.status(500).json({ error: 'Conversion failed: ' + err.message });
    })
    .on('end', () => {
      console.log('Conversion complete');
      fs.unlink(videoPath, (unlinkErr) => {
        if (unlinkErr) console.error('Failed to delete upload:', unlinkErr);
      });

      // Store download link info
      downloadLinks[downloadId] = {
        path: mp3Path,
        filename: originalName + '.mp3',
        createdAt: Date.now()
      };

      // Clean up old files after 1 hour
      setTimeout(() => {
        if (downloadLinks[downloadId]) {
          fs.unlink(mp3Path, (unlinkErr) => {
            if (unlinkErr) console.error('Failed to delete file:', unlinkErr);
          });
          delete downloadLinks[downloadId];
        }
      }, 3600000);

      // Return download ID to frontend
      res.json({ success: true, downloadId: downloadId, filename: originalName + '.mp3' });
    })
    .save(mp3Path);
});

// Route to download the MP3 file
app.get('/download/:id', (req, res) => {
  const downloadId = req.params.id;
  const fileInfo = downloadLinks[downloadId];

  if (!fileInfo) {
    return res.status(404).json({ error: 'File not found or expired' });
  }

  // Check if file exists
  if (!fs.existsSync(fileInfo.path)) {
    delete downloadLinks[downloadId];
    return res.status(404).json({ error: 'File not found' });
  }

  res.download(fileInfo.path, fileInfo.filename);
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large. Maximum size is 500MB.' });
    }
  }
  res.status(500).json({ error: err.message || 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Video to MP3 Converter is ready!');
});
