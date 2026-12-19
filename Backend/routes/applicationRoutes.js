const express = require('express');

const router = express.Router();

const  {
    getApplications,
    getApplicationById,
    createApplications,
    putApplication,
    patchApplication,
    deleteApplication
} = require('../controllers/applicationController');
const protect = require('../middleware/authMiddleware');
const validateApplication = require("../middleware/validateApplication");
const validatePatchApplication = require("../middleware/validatePatchApplication");

router.use(protect);
router.get('/',getApplications);

router.get("/:id",getApplicationById);

router.post('/',validateApplication,createApplications);

router.put('/:id',putApplication);

router.patch('/:id',validatePatchApplication,patchApplication);

router.delete('/:id',deleteApplication);

module.exports = router;