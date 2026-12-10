const validateApplication = (req,res,next) =>{

    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({
        message: "Invalid request body"
    });
}

    const {company, position, status} = req.body;

    const allowedStatuses = ["Applied","Interview","Rejected"];

    const allowedFields = ["company","position","status"];
    const userField = Object.keys(req.body);
    
    const hasInvalidField = userField.some(field => !allowedFields.includes(field));

    if(hasInvalidField){
        return res.status(400).json({
            message: "Unexpected field provided"
        });
    }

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
