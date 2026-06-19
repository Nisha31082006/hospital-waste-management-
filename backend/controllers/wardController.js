const db = require('../config/database');

const getAllWards = async (req, res) => {
  try {
    const { search } = req.query;
    let query = 'SELECT w.*, COUNT(b.id) as bin_count FROM wards w LEFT JOIN bins b ON b.ward_id = w.id WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (w.ward_name LIKE ? OR w.floor_number LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    query += ' GROUP BY w.id ORDER BY w.created_at DESC';

    const [rows] = await db.execute(query, params);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Get wards error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch wards.' });
  }
};

const getWardById = async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM wards WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Ward not found.' });
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch ward.' });
  }
};

const createWard = async (req, res) => {
  try {
    const { ward_name, floor_number } = req.body;
    if (!ward_name || floor_number === undefined) {
      return res.status(400).json({ success: false, message: 'Ward name and floor number are required.' });
    }

    const [result] = await db.execute(
      'INSERT INTO wards (ward_name, floor_number) VALUES (?, ?)',
      [ward_name, floor_number]
    );
    const [newWard] = await db.execute('SELECT * FROM wards WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Ward created successfully.', data: newWard[0] });
  } catch (error) {
    console.error('Create ward error:', error);
    res.status(500).json({ success: false, message: 'Failed to create ward.' });
  }
};

const updateWard = async (req, res) => {
  try {
    const { id } = req.params;
    const { ward_name, floor_number } = req.body;

    const [existing] = await db.execute('SELECT id FROM wards WHERE id = ?', [id]);
    if (existing.length === 0) return res.status(404).json({ success: false, message: 'Ward not found.' });

    await db.execute(
      'UPDATE wards SET ward_name = ?, floor_number = ?, updated_at = NOW() WHERE id = ?',
      [ward_name, floor_number, id]
    );
    const [updated] = await db.execute('SELECT * FROM wards WHERE id = ?', [id]);
    res.json({ success: true, message: 'Ward updated successfully.', data: updated[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update ward.' });
  }
};

const deleteWard = async (req, res) => {
  try {
    const { id } = req.params;
    const [existing] = await db.execute('SELECT id FROM wards WHERE id = ?', [id]);
    if (existing.length === 0) return res.status(404).json({ success: false, message: 'Ward not found.' });

    await db.execute('UPDATE bins SET ward_id = NULL WHERE ward_id = ?', [id]);
    await db.execute('DELETE FROM wards WHERE id = ?', [id]);
    res.json({ success: true, message: 'Ward deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete ward.' });
  }
};

module.exports = { getAllWards, getWardById, createWard, updateWard, deleteWard };
