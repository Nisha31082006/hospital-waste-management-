const db = require('../config/database');
const {
  notifyBinAdded,
  notifyBinUpdated,
  notifyBinDeleted,
  notifyBinAssigned
} = require('../services/notificationService');

const getAllBins = async (req, res) => {
  try {
    const { search, filter, status } = req.query;
    let query = `
      SELECT b.*, w.ward_name, w.floor_number,
             s.staff_name, s.staff_code
      FROM bins b
      LEFT JOIN wards w ON b.ward_id = w.id
      LEFT JOIN staff s ON b.assigned_staff_id = s.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ` AND (b.bin_code LIKE ? OR b.location LIKE ? OR b.waste_type LIKE ? OR s.staff_name LIKE ?)`;
      const s = `%${search}%`;
      params.push(s, s, s, s);
    }
    if (filter && filter !== 'All') {
      query += ` AND b.waste_type = ?`;
      params.push(filter);
    }
    if (status && status !== 'All') {
      query += ` AND b.status = ?`;
      params.push(status);
    }
    query += ` ORDER BY b.created_at DESC`;

    const [rows] = await db.execute(query, params);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Get bins error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch bins.' });
  }
};

const getBinById = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT b.*, w.ward_name, s.staff_name, s.staff_code
       FROM bins b
       LEFT JOIN wards w ON b.ward_id = w.id
       LEFT JOIN staff s ON b.assigned_staff_id = s.id
       WHERE b.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Bin not found.' });
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch bin.' });
  }
};

const createBin = async (req, res) => {
  try {
    const { bin_code, waste_type, fill_level, location, bin_color, ward_id, assigned_staff_id, status } = req.body;

    if (!bin_code || !waste_type || fill_level === undefined || !location || !bin_color) {
      return res.status(400).json({ success: false, message: 'Required fields missing.' });
    }

    const [check] = await db.execute('SELECT id FROM bins WHERE bin_code = ?', [bin_code]);
    if (check.length > 0) {
      return res.status(409).json({ success: false, message: 'Bin code already exists.' });
    }

    const [result] = await db.execute(
      `INSERT INTO bins (bin_code, waste_type, fill_level, location, bin_color, ward_id, assigned_staff_id, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [bin_code, waste_type, fill_level, location, bin_color,
       ward_id || null, assigned_staff_id || null, status || 'Active']
    );

    const [newBin] = await db.execute('SELECT * FROM bins WHERE id = ?', [result.insertId]);
    await notifyBinAdded({ ...newBin[0] });

    if (assigned_staff_id) {
      await db.execute('UPDATE staff SET assigned_bin_id = ? WHERE id = ?', [result.insertId, assigned_staff_id]);
      const [staffRow] = await db.execute('SELECT staff_name FROM staff WHERE id = ?', [assigned_staff_id]);
      if (staffRow.length > 0) {
        await notifyBinAssigned(newBin[0], staffRow[0].staff_name);
      }
    }

    res.status(201).json({ success: true, message: 'Bin created successfully.', data: newBin[0] });
  } catch (error) {
    console.error('Create bin error:', error);
    res.status(500).json({ success: false, message: 'Failed to create bin.' });
  }
};

const updateBin = async (req, res) => {
  try {
    const { id } = req.params;
    const { bin_code, waste_type, fill_level, location, bin_color, ward_id, assigned_staff_id, status } = req.body;

    const [existing] = await db.execute('SELECT * FROM bins WHERE id = ?', [id]);
    if (existing.length === 0) return res.status(404).json({ success: false, message: 'Bin not found.' });

    const oldBin = existing[0];
    const oldFillLevel = oldBin.fill_level;

    const [dupCheck] = await db.execute('SELECT id FROM bins WHERE bin_code = ? AND id != ?', [bin_code, id]);
    if (dupCheck.length > 0) {
      return res.status(409).json({ success: false, message: 'Bin code already in use.' });
    }

    await db.execute(
      `UPDATE bins SET bin_code=?, waste_type=?, fill_level=?, location=?, bin_color=?,
       ward_id=?, assigned_staff_id=?, status=?, updated_at=NOW() WHERE id=?`,
      [bin_code, waste_type, fill_level, location, bin_color,
       ward_id || null, assigned_staff_id || null, status, id]
    );

    const [updatedBin] = await db.execute('SELECT * FROM bins WHERE id = ?', [id]);
    await notifyBinUpdated(updatedBin[0], oldFillLevel);

    if (assigned_staff_id && assigned_staff_id !== oldBin.assigned_staff_id) {
      if (oldBin.assigned_staff_id) {
        await db.execute('UPDATE staff SET assigned_bin_id = NULL WHERE id = ? AND assigned_bin_id = ?', [oldBin.assigned_staff_id, id]);
      }
      await db.execute('UPDATE staff SET assigned_bin_id = ? WHERE id = ?', [id, assigned_staff_id]);
      const [staffRow] = await db.execute('SELECT staff_name FROM staff WHERE id = ?', [assigned_staff_id]);
      if (staffRow.length > 0) {
        await notifyBinAssigned(updatedBin[0], staffRow[0].staff_name);
      }
    }

    res.json({ success: true, message: 'Bin updated successfully.', data: updatedBin[0] });
  } catch (error) {
    console.error('Update bin error:', error);
    res.status(500).json({ success: false, message: 'Failed to update bin.' });
  }
};

const deleteBin = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.execute('SELECT * FROM bins WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Bin not found.' });

    const bin = rows[0];
    if (bin.assigned_staff_id) {
      await db.execute('UPDATE staff SET assigned_bin_id = NULL WHERE id = ? AND assigned_bin_id = ?', [bin.assigned_staff_id, id]);
    }

    await db.execute('DELETE FROM bins WHERE id = ?', [id]);
    await notifyBinDeleted(bin.bin_code, bin.location);

    res.json({ success: true, message: 'Bin deleted successfully.' });
  } catch (error) {
    console.error('Delete bin error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete bin.' });
  }
};

const assignStaff = async (req, res) => {
  try {
    const { id } = req.params;
    const { staff_id } = req.body;

    const [binRows] = await db.execute('SELECT * FROM bins WHERE id = ?', [id]);
    if (binRows.length === 0) return res.status(404).json({ success: false, message: 'Bin not found.' });

    const [staffRows] = await db.execute('SELECT * FROM staff WHERE id = ?', [staff_id]);
    if (staffRows.length === 0) return res.status(404).json({ success: false, message: 'Staff not found.' });

    const oldBin = binRows[0];
    if (oldBin.assigned_staff_id) {
      await db.execute('UPDATE staff SET assigned_bin_id = NULL WHERE id = ?', [oldBin.assigned_staff_id]);
    }

    await db.execute('UPDATE bins SET assigned_staff_id = ? WHERE id = ?', [staff_id, id]);
    await db.execute('UPDATE staff SET assigned_bin_id = ? WHERE id = ?', [id, staff_id]);

    await notifyBinAssigned(binRows[0], staffRows[0].staff_name);

    res.json({ success: true, message: `Bin assigned to ${staffRows[0].staff_name} successfully.` });
  } catch (error) {
    console.error('Assign staff error:', error);
    res.status(500).json({ success: false, message: 'Failed to assign staff.' });
  }
};

module.exports = { getAllBins, getBinById, createBin, updateBin, deleteBin, assignStaff };
