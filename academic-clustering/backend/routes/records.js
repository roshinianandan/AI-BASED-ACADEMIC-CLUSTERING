const express = require('express');
const router = express.Router();
const {
  getAllRecords, getRecord, getMyRecords,
  createRecord, updateRecord, deleteRecord,
  getStats, runKMeans, getKMeansAnalysis
} = require('../controllers/recordController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/my-records', authorize('student'), getMyRecords);
router.get('/stats', authorize('admin', 'faculty'), getStats);
router.get('/kmeans-analysis', authorize('admin', 'faculty'), getKMeansAnalysis);
router.post('/run-kmeans', authorize('admin', 'faculty'), runKMeans);
router.get('/', authorize('admin', 'faculty'), getAllRecords);
router.get('/:id', getRecord);
router.post('/', authorize('admin', 'faculty'), createRecord);
router.put('/:id', authorize('admin', 'faculty'), updateRecord);
router.delete('/:id', authorize('admin', 'faculty'), deleteRecord);

module.exports = router;
