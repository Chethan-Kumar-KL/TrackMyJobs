const applications = require("../data/applications");


const getApplications = (req,res) => {

    const status = req.query.status;

    let filteredapplications = applications;

    if(status){
        filteredapplications = applications.filter(app => app.status === status);

        
    }


    res.json({
        message: "Required applications are fetched",
        count: filteredapplications.length,
        data: filteredapplications    
    });
};

const getApplicationById = (req,res) => {
    
    const id = Number(req.params.id);

    const application = applications.find(app=> app.id === id);

    if(!application){
        return res.status(404).json({
            message: "Application not found"
        });
    }
    
    res.json({
        message: "Application by ID",
        data: application
    });
};

const createApplicaitons = (req,res) => {
    const newApplication = {
        id: Date.now(),
        company: req.body.company,
        position: req.body.position,
        status: req.body.status
    };

    applications.push(newApplication);

    res.status(201).json({
        message: " Applications created successfully ",
        data: newApplication
    });
};


const putApplication = (req,res) =>{
    const id = Number(req.params.id);

    const index = applications.findIndex(app => app.id === id);

    if(index === -1){
        return res.status(404).json({
            message: " Application not found"
        });
    }

    applications[index] = {
        id: id,
        company: req.body.company,
        position: req.body.position,
        status: req.body.status
    };

    res.json({
        message: "Application found",
        data: applications[index]
    });
};

const patchApplication = (req,res) =>{
    const id = Number(req.params.id);

        const application = applications.find(app => app.id === id);

        if(!application){
            return res.status(404).json({
                message: " Application not found"
            });
        }

        Object.assign(application,req.body);

        res.json({
            message: "Application is updated successfully ",
            data: application
        });
};

const deleteApplication = (req,res) =>{
    const id = Number(req.params.id);

        const index = applications.findIndex(app => app.id === id);

        if(index === -1){
            return res.status(404).json({
                message: "Application not found"
            });
        }

        applications.splice(index,1);

        res.json({
            message: "Application deleted successfully"
        });
};



module.exports = {
    getApplications,
    getApplicationById,
    createApplicaitons,
    putApplication,
    patchApplication,
    deleteApplication
};