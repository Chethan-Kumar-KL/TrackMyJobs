const express = require('express');

const router = express.Router();

const  {
    getApplications,
    getApplicationById,
    createApplications,
    putApplication,
    patchApplication,
    deleteApplication,
    getApplicationStats,
    getDailyAnalytics,
    getUpcomingInterviews
} = require('../controllers/applicationController');
const protect = require('../middleware/authMiddleware');
const validateApplication = require("../middleware/validateApplication");
const validatePatchApplication = require("../middleware/validatePatchApplication");

router.use(protect);

router.get('/',getApplications);

router.get('/stats', getApplicationStats);

router.get('/analytics/daily', getDailyAnalytics);

router.get('/interviews/upcoming', getUpcomingInterviews);

router.get("/:id",getApplicationById);

router.post('/',validateApplication,createApplications);

router.put('/:id',validateApplication,putApplication);

router.patch('/:id',validatePatchApplication,patchApplication);

router.delete('/:id',deleteApplication);

module.exports = router;