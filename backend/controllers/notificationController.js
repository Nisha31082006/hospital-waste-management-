const db = require('../config/database');

const getAllNotifications = async (req, res) => {
  try {
    const { filter } = req.query;
    let query = 'SELECT * FROM notifications WHERE 1=1';
    const params = [];

    if (filter && filter !== 'All') {
      query += ' AND type = ?';
      params.push(filter.toLowerCase());
    }
    query += ' ORDER BY created_at DESC';

    const [rows] = await db.execute(query, params);
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch notifications.' });
  }
};

const markAsRead = async (req, res) => {
  try {
    await db.execute('UPDATE notifications SET is_read = 1 WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Notification marked as read.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update notification.' });
  }
};

const markAllRead = async (req, res) => {
  try {
    await db.execute('UPDATE notifications SET is_read = 1');
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update notifications.' });
  }
};

const getUnreadCount = async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT COUNT(*) as count FROM notifications WHERE is_read = 0');
    res.json({ success: true, count: rows[0].count });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch unread count.' });
  }
};

module.exports = { getAllNotifications, markAsRead, markAllRead, getUnreadCount };
