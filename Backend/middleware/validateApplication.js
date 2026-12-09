const validateApplication = (req,res,next) =>{
    const {company, position, status} = req.body;

    const allowedStatuses = ["Applied","Interview","Rejected"];

    if(typeof company !=="string" || typeof position !== "string"|| !company.trim() || !position.trim()){
        return res.status(400).json({
            message: "Invalid application"
        });
    }

    if(!allowedStatuses.includes(status )){
        return res.status(400).json({
                        message: "Invalid Status"
                    });
    }

    next();

};

module.exports = validateApplication;
