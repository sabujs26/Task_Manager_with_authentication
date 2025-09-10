const pool = require('../db');

exports.createTask = async (req, res, next) => {
  try {
    console.log('req.user:', req.user);
    const { title, description, status } = req.body;

    const [result] = await pool.query(
      'INSERT INTO tasks (user_id, title, description, status) VALUES (?, ?, ?, ?)',
      [req.user.id, title, description, status || 'pending']
    );

    res.status(201).json({
      id: result.insertId,
      user_id: req.user.id,
      title,
      description,
      status: status || 'pending'
    });
  } catch (err) {
    next(err);
  }
};


exports.getTasks = async (req, res, next) => {
  try {
    const { status } = req.query;

    let query, params;
    if (req.user.role === 'admin') {
      query = status
        ? 'SELECT * FROM tasks WHERE status = ?'
        : 'SELECT * FROM tasks';
      params = status ? [status] : [];
    } else {
      query = status
        ? 'SELECT * FROM tasks WHERE user_id = ? AND status = ?'
        : 'SELECT * FROM tasks WHERE user_id = ?';
      params = status ? [req.user.id, status] : [req.user.id];
    }

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

exports.getTaskById = async (req, res, next) => {
  try {
    const taskId = req.params.id;
    const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [taskId]);

    if (!rows.length) return res.status(404).json({ error: 'Task not found' });

    const task = rows[0];

    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    res.json(task);
  } catch (err) {
    next(err);
  }
};

exports.updateTask = async (req, res, next) => {
  try {
    const taskId = req.params.id;
    const { title, description, status } = req.body;

    const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [taskId]);
    if (!rows.length) return res.status(404).json({ error: 'Task not found' });

    const task = rows[0];

    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    await pool.query(
      'UPDATE tasks SET title = ?, description = ?, status = ? WHERE id = ?',
      [title || task.title, description || task.description, status || task.status, taskId]
    );

    res.json({ message: 'Task updated successfully' });
  } catch (err) {
    next(err);
  }
};

exports.deleteTask = async (req, res, next) => {
  try {
    const taskId = req.params.id;

    const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [taskId]);
    if (!rows.length) return res.status(404).json({ error: 'Task not found' });

    const task = rows[0];

    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    await pool.query('DELETE FROM tasks WHERE id = ?', [taskId]);
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    next(err);
  }
};
