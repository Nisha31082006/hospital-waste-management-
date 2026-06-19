const db = require('../config/database');

const getAllPickups = async (req, res) => {
  try {
    const { search, filter, sort } = req.query;
    let query = `
      SELECT ph.*, b.bin_code, s.staff_name, s.staff_code,
             w.ward_name, ph.waste_type
      FROM pickup_history ph
      LEFT JOIN bins b ON ph.bin_id = b.id
      LEFT JOIN staff s ON ph.staff_id = s.id
      LEFT JOIN wards w ON ph.ward_id = w.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ` AND (b.bin_code LIKE ? OR s.staff_name LIKE ? OR w.ward_name LIKE ? OR ph.waste_type LIKE ?)`;
      const s = `%${search}%`;
      params.push(s, s, s, s);
    }
    if (filter && filter !== 'All') {
      query += ' AND ph.waste_type = ?';
      params.push(filter);
    }

    const sortOrder = sort === 'asc' ? 'ASC' : 'DESC';
    query += ` ORDER BY ph.pickup_date ${sortOrder}, ph.pickup_time ${sortOrder}`;

    const [rows] = await db.execute(query, params);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Get pickups error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch pickup history.' });
  }
};

const createPickup = async (req, res) => {
  try {
    const { bin_id, staff_id, ward_id, waste_type, pickup_date, pickup_time, notes } = req.body;
    if (!bin_id || !staff_id || !pickup_date || !pickup_time) {
      return res.status(400).json({ success: false, message: 'Required fields missing.' });
    }

    const [result] = await db.execute(
      'INSERT INTO pickup_history (bin_id, staff_id, ward_id, waste_type, pickup_date, pickup_time, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [bin_id, staff_id, ward_id || null, waste_type, pickup_date, pickup_time, notes || null]
    );
    const [newPickup] = await db.execute('SELECT * FROM pickup_history WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Pickup record created.', data: newPickup[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create pickup record.' });
  }
};

module.exports = { getAllPickups, createPickup };
