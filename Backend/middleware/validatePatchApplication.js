
const validatePatchApplication = (req,res,next) => {

    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({
        message: "Invalid request body"
    });
    }

    const userField = Object.keys(req.body);
    const allowedFields = ["company","position","status"];
    const allowedStatuses = ["Applied","Interview","Rejected"];
    const hasInvalidField = userField.some((field) => !allowedFields.includes(field));


    if(userField.length === 0){
    return res.status(400).json({
        message: "At least one field is required"
    });
    }

    if(hasInvalidField){
        return res.status(400).json({
            message: "Invalid Field"
        });
    }

    const hasInvalidEntry = userField.some((field)=>{

        if(field === "company" || field === "position"){
            if (typeof req.body[field] !== "string" || !req.body[field].trim()) {
                return true;
            }
        }
        else{
            
            if(!allowedStatuses.includes(req.body[field])){
                return true;
            }
        }
   
    });

    if(hasInvalidEntry){
            return res.status(400).json({
                    message: "Invalid Entry"
                });
            }

    next();
};

module.exports = validatePatchApplication;