const mongoose = require('mongoose');

const dataSnapshotSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: ['traffic', 'air_quality', 'waste', 'transit', 'aggregated']
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  fetchedAt: {
    type: Date,
    default: Date.now,
    expires: 3600 // auto-delete snapshots older than 1 hour if not needed
  }
});

module.exports = mongoose.model('DataSnapshot', dataSnapshotSchema);
