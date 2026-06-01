const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const methodOverride = require('method-override');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const adminSectionsRoutes = require('./routes/adminSections');
const adminOffersRoutes = require('./routes/adminOffers');
const adminUploadRoutes = require('./routes/adminUpload');
const publicRoutes = require('./routes/public');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.locals.toEmbedUrl = function toEmbedUrl(url) {
  if (!url) return '';
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  return url;
};

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(methodOverride('_method'));
app.use('/static', express.static(path.join(__dirname, 'public')));

// Serve the main frontend at root
app.use(express.static(path.join(__dirname, '../../')));

const corsOrigin = process.env.FRONTEND_ORIGIN || '*';
app.use('/api', cors({ origin: corsOrigin, credentials: true }));

app.use('/', authRoutes);
app.use('/admin', adminSectionsRoutes);
app.use('/admin', adminOffersRoutes);
app.use('/admin', adminUploadRoutes);
app.use('/api/v1', publicRoutes);

app.use((req, res) => res.status(404).send('Not found'));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('Internal server error');
});

module.exports = app;
