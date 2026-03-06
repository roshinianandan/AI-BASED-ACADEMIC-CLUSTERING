const mongoose = require('mongoose');
const { ruleBasedCluster, getClusterLabel, generateSuggestions } = require('../utils/kmeans');

const academicRecordSchema = new mongoose.Schema({
  studentId: { type: String, required: [true, 'Student ID is required'], trim: true },
  studentUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  studentName: { type: String, required: [true, 'Student name is required'], trim: true },
  department: { type: String, required: [true, 'Department is required'], trim: true },
  term: { type: String, required: [true, 'Term is required'], trim: true },
  attendance: { type: Number, required: true, min: 0, max: 100 },
  cgpa: { type: Number, required: true, min: 0, max: 10 },
  internalMarks: { type: Number, required: true, min: 0, max: 100 },
  backlogs: { type: Number, required: true, min: 0, default: 0 },
  cluster: { type: String, enum: ['A', 'B', 'C'], default: 'C' },
  clusterLabel: { type: String, enum: ['High Performer', 'Medium Performer', 'Low Performer'], default: 'Low Performer' },
  clusterMethod: { type: String, enum: ['kmeans', 'rule-based'], default: 'rule-based' },
  kmeansMetadata: { normalizedScore: Number, iterations: Number, centroidCount: Number },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  suggestions: [{ type: String }]
}, { timestamps: true });

academicRecordSchema.pre('save', function (next) {
  const cluster = ruleBasedCluster(this);
  this.cluster = cluster;
  this.clusterLabel = getClusterLabel(cluster);
  this.clusterMethod = 'rule-based';
  this.suggestions = generateSuggestions({ ...this.toObject(), cluster });
  next();
});

module.exports = mongoose.model('AcademicRecord', academicRecordSchema);
