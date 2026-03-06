const AcademicRecord = require('../models/AcademicRecord');
const User = require('../models/User');
const { kMeansClustering, getClusterLabel, generateSuggestions } = require('../utils/kmeans');

// @desc    Get all records
// @route   GET /api/records
// @access  Admin, Faculty
exports.getAllRecords = async (req, res) => {
  try {
    const { department, term, cluster, search, page = 1, limit = 20 } = req.query;
    const query = {};
    if (department) query.department = { $regex: department, $options: 'i' };
    if (term) query.term = term;
    if (cluster) query.cluster = cluster;
    if (search) query.$or = [
      { studentId: { $regex: search, $options: 'i' } },
      { studentName: { $regex: search, $options: 'i' } }
    ];

    const total = await AcademicRecord.countDocuments(query);
    const records = await AcademicRecord.find(query)
      .populate('addedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({ success: true, count: records.length, total, pages: Math.ceil(total / limit), currentPage: Number(page), records });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single record
// @route   GET /api/records/:id
// @access  Private
exports.getRecord = async (req, res) => {
  try {
    const record = await AcademicRecord.findById(req.params.id).populate('addedBy', 'name email');
    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get student's own records
// @route   GET /api/records/my-records
// @access  Student
exports.getMyRecords = async (req, res) => {
  try {
    const records = await AcademicRecord.find({
      $or: [
        { studentUserId: req.user._id },
        { studentId: req.user.studentId }
      ]
    }).sort({ createdAt: -1 });
    res.json({ success: true, count: records.length, records });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create record
// @route   POST /api/records
// @access  Faculty, Admin
exports.createRecord = async (req, res) => {
  try {
    const { studentId, studentName, department, term, attendance, cgpa, internalMarks, backlogs } = req.body;

    let studentUserId = null;
    const studentUser = await User.findOne({ studentId, role: 'student' });
    if (studentUser) studentUserId = studentUser._id;

    const record = await AcademicRecord.create({
      studentId, studentName, studentUserId, department, term,
      attendance, cgpa, internalMarks, backlogs,
      addedBy: req.user._id
    });

    res.status(201).json({ success: true, message: 'Record created successfully', record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update record
// @route   PUT /api/records/:id
// @access  Faculty, Admin
exports.updateRecord = async (req, res) => {
  try {
    const { studentId, studentName, department, term, attendance, cgpa, internalMarks, backlogs } = req.body;

    let record = await AcademicRecord.findById(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });

    const { ruleBasedCluster } = require('../utils/kmeans');
    const newData = { cgpa, attendance, internalMarks, backlogs };
    const cluster = ruleBasedCluster(newData);
    const clusterLabel = getClusterLabel(cluster);
    const suggestions = generateSuggestions({ ...newData, cluster });

    record = await AcademicRecord.findByIdAndUpdate(
      req.params.id,
      { studentId, studentName, department, term, attendance, cgpa, internalMarks, backlogs, cluster, clusterLabel, suggestions, clusterMethod: 'rule-based' },
      { new: true, runValidators: true }
    );

    res.json({ success: true, message: 'Record updated successfully', record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete record
// @route   DELETE /api/records/:id
// @access  Faculty, Admin
exports.deleteRecord = async (req, res) => {
  try {
    const record = await AcademicRecord.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, message: 'Record deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get clustering stats
// @route   GET /api/records/stats
// @access  Admin, Faculty
exports.getStats = async (req, res) => {
  try {
    const total = await AcademicRecord.countDocuments();
    const clusterA = await AcademicRecord.countDocuments({ cluster: 'A' });
    const clusterB = await AcademicRecord.countDocuments({ cluster: 'B' });
    const clusterC = await AcademicRecord.countDocuments({ cluster: 'C' });

    const avgStats = await AcademicRecord.aggregate([{
      $group: {
        _id: null,
        avgCgpa: { $avg: '$cgpa' },
        avgAttendance: { $avg: '$attendance' },
        avgInternal: { $avg: '$internalMarks' },
        avgBacklogs: { $avg: '$backlogs' }
      }
    }]);

    const departmentStats = await AcademicRecord.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 }, avgCgpa: { $avg: '$cgpa' } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      stats: {
        total,
        clusters: { A: clusterA, B: clusterB, C: clusterC },
        averages: avgStats[0] || {},
        byDepartment: departmentStats
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Run K-Means clustering on all records and update DB
// @route   POST /api/records/run-kmeans
// @access  Admin, Faculty
exports.runKMeans = async (req, res) => {
  try {
    const { department, term } = req.body;
    const query = {};
    if (department) query.department = department;
    if (term) query.term = term;

    const records = await AcademicRecord.find(query);
    if (records.length < 3) {
      return res.status(400).json({
        success: false,
        message: `Need at least 3 records to run K-Means. Currently have ${records.length}.`
      });
    }

    const clustered = kMeansClustering(records.map(r => r.toObject()), 3);

    const bulkOps = clustered.map(student => ({
      updateOne: {
        filter: { _id: student._id },
        update: {
          $set: {
            cluster: student.kmeansCluster,
            clusterLabel: getClusterLabel(student.kmeansCluster),
            clusterMethod: 'kmeans',
            kmeansMetadata: student.kmeansMetadata || {},
            suggestions: generateSuggestions({ ...student, cluster: student.kmeansCluster })
          }
        }
      }
    }));

    await AcademicRecord.bulkWrite(bulkOps);

    const clusterCounts = { A: 0, B: 0, C: 0 };
    clustered.forEach(s => { clusterCounts[s.kmeansCluster]++; });

    res.json({
      success: true,
      message: `K-Means clustering completed on ${records.length} records`,
      results: {
        totalRecords: records.length,
        iterations: clustered[0]?.kmeansMetadata?.iterations || 0,
        clusters: {
          A: { count: clusterCounts.A, label: 'High Performer' },
          B: { count: clusterCounts.B, label: 'Medium Performer' },
          C: { count: clusterCounts.C, label: 'Low Performer' }
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get K-Means cluster analysis
// @route   GET /api/records/kmeans-analysis
// @access  Admin, Faculty
exports.getKMeansAnalysis = async (req, res) => {
  try {
    const records = await AcademicRecord.find();
    if (records.length === 0) {
      return res.json({ success: true, analysis: null, message: 'No records found' });
    }

    const byMethod = await AcademicRecord.aggregate([
      { $group: { _id: '$clusterMethod', count: { $sum: 1 } } }
    ]);

    const clusterStats = await AcademicRecord.aggregate([
      {
        $group: {
          _id: '$cluster',
          count: { $sum: 1 },
          avgCgpa: { $avg: '$cgpa' },
          avgAttendance: { $avg: '$attendance' },
          avgInternal: { $avg: '$internalMarks' },
          avgBacklogs: { $avg: '$backlogs' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      analysis: {
        totalRecords: records.length,
        clusteringMethod: byMethod,
        clusterStats,
        lastUpdated: records.sort((a, b) => b.updatedAt - a.updatedAt)[0]?.updatedAt
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
