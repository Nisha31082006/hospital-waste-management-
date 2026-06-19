const db = require('../config/database');
const { notifyBinCleaned, notifyPickupCompleted } = require('../services/notificationService');

const getAllStaff = async (req, res) => {
  try {
    const { search } = req.query;
    let query = `
      SELECT s.*,
             ab.bin_code AS assigned_bin_code, ab.location AS assigned_bin_location,
             cb.bin_code AS last_cleaned_bin_code
      FROM staff s
      LEFT JOIN bins ab ON s.assigned_bin_id = ab.id
      LEFT JOIN bins cb ON s.last_cleaned_bin_id = cb.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ' AND (s.staff_name LIKE ? OR s.staff_code LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    query += ' ORDER BY s.created_at DESC';

    const [rows] = await db.execute(query, params);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Get staff error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch staff.' });
  }
};

const getStaffById = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT s.*, ab.bin_code AS assigned_bin_code, ab.location AS assigned_bin_location
       FROM staff s
       LEFT JOIN bins ab ON s.assigned_bin_id = ab.id
       WHERE s.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Staff not found.' });
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch staff.' });
  }
};

const createStaff = async (req, res) => {
  try {
    const { staff_code, staff_name } = req.body;
    if (!staff_code || !staff_name) {
      return res.status(400).json({ success: false, message: 'Staff code and name are required.' });
    }

    const [check] = await db.execute('SELECT id FROM staff WHERE staff_code = ?', [staff_code]);
    if (check.length > 0) {
      return res.status(409).json({ success: false, message: 'Staff code already exists.' });
    }

    const [result] = await db.execute(
      'INSERT INTO staff (staff_code, staff_name) VALUES (?, ?)',
      [staff_code, staff_name]
    );
    const [newStaff] = await db.execute('SELECT * FROM staff WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Staff member added successfully.', data: newStaff[0] });
  } catch (error) {
    console.error('Create staff error:', error);
    res.status(500).json({ success: false, message: 'Failed to create staff.' });
  }
};

const updateStaff = async (req, res) => {
  try {
    const { id } = req.params;
    const { staff_code, staff_name } = req.body;

    const [existing] = await db.execute('SELECT id FROM staff WHERE id = ?', [id]);
    if (existing.length === 0) return res.status(404).json({ success: false, message: 'Staff not found.' });

    const [dupCheck] = await db.execute('SELECT id FROM staff WHERE staff_code = ? AND id != ?', [staff_code, id]);
    if (dupCheck.length > 0) {
      return res.status(409).json({ success: false, message: 'Staff code already in use.' });
    }

    await db.execute(
      'UPDATE staff SET staff_code = ?, staff_name = ?, updated_at = NOW() WHERE id = ?',
      [staff_code, staff_name, id]
    );
    const [updated] = await db.execute('SELECT * FROM staff WHERE id = ?', [id]);
    res.json({ success: true, message: 'Staff updated successfully.', data: updated[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update staff.' });
  }
};

const deleteStaff = async (req, res) => {
  try {
    const { id } = req.params;
    const [existing] = await db.execute('SELECT id FROM staff WHERE id = ?', [id]);
    if (existing.length === 0) return res.status(404).json({ success: false, message: 'Staff not found.' });

    await db.execute('UPDATE bins SET assigned_staff_id = NULL WHERE assigned_staff_id = ?', [id]);
    await db.execute('DELETE FROM staff WHERE id = ?', [id]);
    res.json({ success: true, message: 'Staff deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete staff.' });
  }
};

const markBinCleaned = async (req, res) => {
  try {
    const { id } = req.params; // staff id
    const { bin_id } = req.body;

    const [staffRows] = await db.execute('SELECT * FROM staff WHERE id = ?', [id]);
    if (staffRows.length === 0) return res.status(404).json({ success: false, message: 'Staff not found.' });

    const [binRows] = await db.execute(
      `SELECT b.*, w.id AS ward_id_val, w.ward_name FROM bins b
       LEFT JOIN wards w ON b.ward_id = w.id
       WHERE b.id = ?`,
      [bin_id]
    );
    if (binRows.length === 0) return res.status(404).json({ success: false, message: 'Bin not found.' });

    const staff = staffRows[0];
    const bin = binRows[0];
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toTimeString().split(' ')[0];

    // Update bin status and fill level
    await db.execute(
      'UPDATE bins SET status = ?, fill_level = 0, updated_at = NOW() WHERE id = ?',
      ['Cleaned', bin_id]
    );

    // Update staff last cleaning info
    await db.execute(
      'UPDATE staff SET last_cleaned_bin_id = ?, last_cleaning_date = ?, last_cleaning_time = ?, updated_at = NOW() WHERE id = ?',
      [bin_id, dateStr, timeStr, id]
    );

    // Create pickup history record
    await db.execute(
      'INSERT INTO pickup_history (bin_id, staff_id, ward_id, waste_type, pickup_date, pickup_time, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [bin_id, id, bin.ward_id || null, bin.waste_type, dateStr, timeStr, 'Bin marked as cleaned by staff']
    );

    // Send notifications
    await notifyBinCleaned(bin, staff.staff_name);
    await notifyPickupCompleted(bin.bin_code, bin.location, staff.staff_name);

    res.json({ success: true, message: `Bin ${bin.bin_code} marked as cleaned successfully.` });
  } catch (error) {
    console.error('Mark bin cleaned error:', error);
    res.status(500).json({ success: false, message: 'Failed to mark bin as cleaned.' });
  }
};

const assignBin = async (req, res) => {
  try {
    const { id } = req.params;
    const { bin_id } = req.body;

    const [staffRows] = await db.execute('SELECT * FROM staff WHERE id = ?', [id]);
    if (staffRows.length === 0) return res.status(404).json({ success: false, message: 'Staff not found.' });

    const [binRows] = await db.execute('SELECT * FROM bins WHERE id = ?', [bin_id]);
    if (binRows.length === 0) return res.status(404).json({ success: false, message: 'Bin not found.' });

    // Unassign old bin
    const staff = staffRows[0];
    if (staff.assigned_bin_id) {
      await db.execute('UPDATE bins SET assigned_staff_id = NULL WHERE id = ?', [staff.assigned_bin_id]);
    }

    await db.execute('UPDATE staff SET assigned_bin_id = ? WHERE id = ?', [bin_id, id]);
    await db.execute('UPDATE bins SET assigned_staff_id = ? WHERE id = ?', [id, bin_id]);

    res.json({ success: true, message: 'Bin assigned to staff successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to assign bin.' });
  }
};

module.exports = { getAllStaff, getStaffById, createStaff, updateStaff, deleteStaff, markBinCleaned, assignBin };
