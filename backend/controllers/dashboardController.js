const db = require('../config/database');

const getDashboardStats = async (req, res) => {
  try {
    const [[wardCount]] = await db.execute('SELECT COUNT(*) as total FROM wards');
    const [[staffCount]] = await db.execute('SELECT COUNT(*) as total FROM staff');
    const [[binCount]] = await db.execute('SELECT COUNT(*) as total FROM bins');
    const [[pickupCount]] = await db.execute('SELECT COUNT(*) as total FROM pickup_history');
    const [[criticalBins]] = await db.execute("SELECT COUNT(*) as total FROM bins WHERE fill_level >= 80");
    const [[unreadNotif]] = await db.execute("SELECT COUNT(*) as total FROM notifications WHERE is_read = 0");

    const [recentPickups] = await db.execute(`
      SELECT ph.*, b.bin_code, s.staff_name, w.ward_name, ph.waste_type
      FROM pickup_history ph
      LEFT JOIN bins b ON ph.bin_id = b.id
      LEFT JOIN staff s ON ph.staff_id = s.id
      LEFT JOIN wards w ON ph.ward_id = w.id
      ORDER BY ph.created_at DESC LIMIT 5
    `);

    const [recentNotifications] = await db.execute(
      'SELECT * FROM notifications ORDER BY created_at DESC LIMIT 5'
    );

    const [recentBinActivity] = await db.execute(`
      SELECT b.*, w.ward_name, s.staff_name
      FROM bins b
      LEFT JOIN wards w ON b.ward_id = w.id
      LEFT JOIN staff s ON b.assigned_staff_id = s.id
      ORDER BY b.updated_at DESC LIMIT 5
    `);

    const [criticalBinList] = await db.execute(`
      SELECT b.*, w.ward_name, s.staff_name
      FROM bins b
      LEFT JOIN wards w ON b.ward_id = w.id
      LEFT JOIN staff s ON b.assigned_staff_id = s.id
      WHERE b.fill_level >= 80
      ORDER BY b.fill_level DESC LIMIT 5
    `);

    res.json({
      success: true,
      data: {
        stats: {
          totalWards: wardCount.total,
          totalStaff: staffCount.total,
          totalBins: binCount.total,
          totalPickups: pickupCount.total,
          criticalBins: criticalBins.total,
          unreadNotifications: unreadNotif.total
        },
        recentPickups,
        recentNotifications,
        recentBinActivity,
        criticalBinList
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard data.' });
  }
};

module.exports = { getDashboardStats };
