const db = require('../config/database');

const createNotification = async (message, type, relatedBinId = null, relatedStaffId = null) => {
  try {
    await db.execute(
      'INSERT INTO notifications (message, type, related_bin_id, related_staff_id) VALUES (?, ?, ?, ?)',
      [message, type, relatedBinId, relatedStaffId]
    );
  } catch (error) {
    console.error('Failed to create notification:', error.message);
  }
};

const getFillLevelType = (fillLevel) => {
  if (fillLevel >= 80) return 'critical';
  if (fillLevel >= 70) return 'warning';
  return 'info';
};

const notifyBinAdded = async (bin) => {
  const message = `INFO: New bin ${bin.bin_code} has been added to ${bin.location}.`;
  await createNotification(message, 'info', bin.id);

  if (bin.fill_level >= 80) {
    const critMsg = `CRITICAL: Bin ${bin.bin_code} at ${bin.location} was added with ${bin.fill_level}% fill level. Immediate pickup required!`;
    await createNotification(critMsg, 'critical', bin.id);
  } else if (bin.fill_level >= 70) {
    const warnMsg = `WARNING: Bin ${bin.bin_code} at ${bin.location} was added with ${bin.fill_level}% fill level. Schedule pickup soon.`;
    await createNotification(warnMsg, 'warning', bin.id);
  }
};

const notifyBinUpdated = async (bin, oldFillLevel) => {
  const message = `INFO: Bin ${bin.bin_code} at ${bin.location} has been updated.`;
  await createNotification(message, 'info', bin.id);

  if (oldFillLevel !== bin.fill_level) {
    if (bin.fill_level >= 80) {
      const critMsg = `CRITICAL: Bin ${bin.bin_code} at ${bin.location} has reached ${bin.fill_level}% fill level. Immediate pickup required!`;
      await createNotification(critMsg, 'critical', bin.id);
    } else if (bin.fill_level >= 70) {
      const warnMsg = `WARNING: Bin ${bin.bin_code} at ${bin.location} is at ${bin.fill_level}% fill level. Schedule pickup soon.`;
      await createNotification(warnMsg, 'warning', bin.id);
    }
  }
};

const notifyBinDeleted = async (binCode, location) => {
  const message = `INFO: Bin ${binCode} has been removed from ${location}.`;
  await createNotification(message, 'info');
};

const notifyBinAssigned = async (bin, staffName) => {
  const message = `INFO: Bin ${bin.bin_code} at ${bin.location} has been assigned to ${staffName}.`;
  await createNotification(message, 'info', bin.id);
};

const notifyBinCleaned = async (bin, staffName) => {
  const message = `INFO: Bin ${bin.bin_code} at ${bin.location} has been successfully cleaned and reset by ${staffName}.`;
  await createNotification(message, 'info', bin.id);
};

const notifyPickupCompleted = async (binCode, location, staffName) => {
  const message = `INFO: Pickup completed for Bin ${binCode} at ${location} by ${staffName}.`;
  await createNotification(message, 'info');
};

module.exports = {
  createNotification,
  getFillLevelType,
  notifyBinAdded,
  notifyBinUpdated,
  notifyBinDeleted,
  notifyBinAssigned,
  notifyBinCleaned,
  notifyPickupCompleted
};
