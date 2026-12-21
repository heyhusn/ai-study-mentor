import express from 'express';
import cors from 'cors';
import apiRouter from './routes/api.js';
import { getDb } from './data/store.js';
import { UPLOAD_ROOT } from './services/uploads.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '14mb' }));

// Photos that mentors upload (gig photos and profile pictures)
app.use(
  '/uploads',
  express.static(UPLOAD_ROOT, {
    maxAge: '7d',
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
  })
);

// Ensure DB initializes at startup
getDb();

app.use('/api', apiRouter);

// Friendly JSON errors (for example when a request body is too large)
app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Photos are too large. Try fewer or smaller photos.' });
  }
  console.error(err);
  res.status(err?.status || 500).json({ error: err?.message || 'Unexpected server error' });
});

app.listen(PORT, () => {
  console.log(`Abroad Ease Node.js server listening on http://localhost:${PORT}`);
});
