const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// ==================== DUMMY VERİ ====================
const allGames = [
  { id: 1, name: 'Elden Ring', price: 39.99, currency: '$', image: '🎮', category: 'RPG', rating: 4.8, downloads: '500K', release: 2022, age: '16+' },
  { id: 2, name: 'Baldur\'s Gate 3', price: 39.99, currency: '€', image: '⚔️', category: 'RPG', rating: 4.9, downloads: '1M', release: 2023, age: '18+' },
  { id: 3, name: 'Starfield', price: 49.99, currency: '€', image: '🚀', category: 'Action', rating: 4.5, downloads: '300K', release: 2023, age: '16+' },
  { id: 4, name: 'Cyberpunk 2077', price: 29.99, currency: '€', image: '🌃', category: 'Action', rating: 4.2, downloads: '2M', release: 2020, age: '18+' },
  { id: 5, name: 'The Witcher 3', price: 19.99, currency: '$', image: '🐺', category: 'RPG', rating: 4.9, downloads: '3M', release: 2015, age: '18+' },
  { id: 6, name: 'Dark Souls 3', price: 39.99, currency: '€', image: '💀', category: 'RPG', rating: 4.7, downloads: '500K', release: 2016, age: '16+' },
  { id: 7, name: 'Fortnite', price: 0, currency: '$', image: '🎯', category: 'Action', rating: 4.3, downloads: '10M', release: 2018, age: '12+' },
  { id: 8, name: 'Valorant', price: 0, currency: '$', image: '💣', category: 'Shooter', rating: 4.6, downloads: '5M', release: 2020, age: '12+' },
  { id: 9, name: 'Dota 2', price: 0, currency: '$', image: '🎮', category: 'Strategy', rating: 4.4, downloads: '2M', release: 2013, age: '13+' },
  { id: 10, name: 'Call of Duty', price: 69.99, currency: '€', image: '🔫', category: 'Shooter', rating: 4.3, downloads: '1M', release: 2023, age: '18+' },
  { id: 11, name: 'Minecraft', price: 26.95, currency: '€', image: '⛏️', category: 'Adventure', rating: 4.8, downloads: '5M', release: 2011, age: '3+' },
  { id: 12, name: 'Hogwarts Legacy', price: 49.99, currency: '€', image: '🪄', category: 'RPG', rating: 4.5, downloads: '800K', release: 2023, age: '12+' },
  { id: 13, name: 'Street Fighter 6', price: 39.99, currency: '€', image: '👊', category: 'Fighting', rating: 4.7, downloads: '300K', release: 2023, age: '16+' },
  { id: 14, name: 'Palworld', price: 29.99, currency: '€', image: '🐾', category: 'Adventure', rating: 4.6, downloads: '400K', release: 2024, age: '12+' },
  { id: 15, name: 'Helldivers 2', price: 39.99, currency: '€', image: '⚡', category: 'Shooter', rating: 4.7, downloads: '600K', release: 2024, age: '16+' },
];

// ==================== ROUTES ====================

// ANA SAYFA
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// TÜM OYUNLAR (Pagination ile)
app.get('/api/games', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const perPage = parseInt(req.query.perPage) || 20;
  const category = req.query.category || '';
  const sort = req.query.sort || 'trending'; // trending, price-low, price-high, rating
  const search = req.query.search || '';

  let filtered = [...allGames];

  // Arama filtresi
  if (search) {
    filtered = filtered.filter(game =>
      game.name.toLowerCase().includes(search.toLowerCase())
    );
  }

  // Kategori filtresi
  if (category) {
    filtered = filtered.filter(game => game.category === category);
  }

  // Sıralama
  if (sort === 'price-low') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-high') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sort === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  } else if (sort === 'trending') {
    filtered.sort((a, b) => b.downloads.localeCompare(a.downloads));
  }

  // Pagination
  const totalPages = Math.ceil(filtered.length / perPage);
  const start = (page - 1) * perPage;
  const end = start + perPage;
  const paginatedGames = filtered.slice(start, end);

  res.json({
    games: paginatedGames,
    totalGames: filtered.length,
    currentPage: page,
    totalPages: totalPages,
    perPage: perPage
  });
});

// POPÜLERLİK (Belirli süre içinde)
app.get('/api/popular', (req, res) => {
  const period = req.query.period || 'day'; // day, week, month

  // Basit sıralama (downloads'a göre)
  const sorted = [...allGames].sort((a, b) => {
    const aNum = parseInt(a.downloads);
    const bNum = parseInt(b.downloads);
    return bNum - aNum;
  });

  res.json({
    period: period,
    games: sorted.slice(0, 10)
  });
});

// KATEGORİLER
app.get('/api/categories', (req, res) => {
  const categories = [...new Set(allGames.map(game => game.category))];
  res.json({ categories });
});

// OYUN DETAYLARI
app.get('/api/games/:id', (req, res) => {
  const game = allGames.find(g => g.id === parseInt(req.params.id));
  if (!game) {
    return res.status(404).json({ error: 'Oyun bulunamadı' });
  }
  res.json(game);
});

// HEALTH CHECK
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server çalışıyor' });
});

// ==================== SERVER BAŞLAT ====================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🎮 Server http://localhost:${PORT} portunda çalışıyor!`);
  console.log(`📊 API: http://localhost:${PORT}/api/games`);
  console.log(`🔥 Popüler: http://localhost:${PORT}/api/popular`);
});