const express = require('express');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser'); 
dotenv.config();

const pool = require('./db'); 
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');

const app = express();

pool.getConnection()
  .then(conn => {
    console.log('Database connected');
    conn.release(); 
  })
  .catch(err => {
    console.error('Database connection failed:', err);
    process.exit(1);
  });

app.use(express.json());
app.use(cookieParser()); 

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

app.get('/pingdb', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 + 1 AS solution');
    res.json({ dbConnected: true, result: rows[0].solution });
  } catch (err) {
    res.status(500).json({ dbConnected: false, error: err.message });
  }
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
