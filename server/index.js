require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors({
  origin: 'http://localhost:5173'
}));

app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    message: 'Sanni AI Studio Backend is running!'
  });
});

app.post('/api/test', (req, res) => {
  res.json({
    message: 'Frontend connected successfully to Backend!',
    received: req.body
  });
});

app.listen(PORT, () => {
  console.log(`Sanni AI Studio server running at http://localhost:${PORT}`);
});
