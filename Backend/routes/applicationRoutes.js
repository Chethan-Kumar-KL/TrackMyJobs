const express = require('express');

const router = express.Router();

const  {
    getApplications,
    getApplicationById,
    createApplicaitons,
    putApplication,
    patchApplication,
    deleteApplication
} = require('../controllers/applicationController');
const validateApplication = require("../middleware/validateApplication");


router.get('/',getApplications);

router.get("/:id",getApplicationById);

router.post('/',validateApplication,createApplicaitons);

router.put('/:id',putApplication);

router.patch('/:id',patchApplication);

router.delete('/:id',deleteApplication);



module.exports = router;