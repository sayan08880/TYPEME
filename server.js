/**
 * TYPEME / TypeLux — Node.js backend
 * Pure Express server (Python/Flask fully removed)
 */

const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 5000;

// Paths
const PUBLIC_DIR = path.join(__dirname, 'public');
const STORIES_PATH = path.join(PUBLIC_DIR, 'stories', 'stories.json');

// Multer config — memory storage, 2 MB limit, .txt only
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/plain' || file.originalname.toLowerCase().endsWith('.txt')) {
      cb(null, true);
    } else {
      cb(new Error('Only .txt files are allowed'));
    }
  }
});

// Middleware
app.use(express.json());
app.use(express.static(PUBLIC_DIR));

// Load stories helper
function loadStories() {
  try {
    const raw = fs.readFileSync(STORIES_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load stories:', err.message);
    return { stories: [] };
  }
}

// ---------- Routes ----------

// Serve main page
app.get('/', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

// List all stories
app.get('/api/stories', (req, res) => {
  const data = loadStories();
  res.json(data);
});

// Get story by index
app.get('/api/story/:index', (req, res) => {
  const index = parseInt(req.params.index, 10);
  const data = loadStories();
  const stories = data.stories || [];

  if (Number.isInteger(index) && index >= 0 && index < stories.length) {
    return res.json(stories[index]);
  }
  res.status(404).json({ error: 'Story not found' });
});

// Random story
app.get('/api/random-story', (req, res) => {
  const data = loadStories();
  const stories = data.stories || [];

  if (stories.length === 0) {
    return res.status(404).json({ error: 'No stories available' });
  }

  const story = stories[Math.floor(Math.random() * stories.length)];
  res.json(story);
});

// Upload .txt file (optional server-side processing)
app.post('/api/upload', (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ error: 'File too large. Maximum size is 2 MB.' });
        }
        return res.status(400).json({ error: err.message });
      }
      return res.status(400).json({ error: err.message || 'Upload failed' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file part' });
    }

    try {
      let content = req.file.buffer.toString('utf8');
      // Basic sanitization
      content = content.replace(/\x00/g, '');

      const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

      if (wordCount > 30000) {
        return res.status(400).json({
          error: `Text exceeds 30,000 word limit. Found ${wordCount} words.`
        });
      }

      res.json({
        content,
        word_count: wordCount,
        char_count: content.length
      });
    } catch (e) {
      res.status(400).json({ error: `Failed to read file: ${e.message}` });
    }
  });
});

// 404 for unknown API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`TYPEME server running at http://localhost:${PORT}`);
  console.log(`Open http://localhost:${PORT} in your browser`);
});
