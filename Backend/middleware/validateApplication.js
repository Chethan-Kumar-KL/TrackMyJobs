const validateApplication = (req, res, next) => {

    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        return res.status(400).json({
            message: "Invalid request body"
        });
    }

    const { company, position, status, interviewDate } = req.body;

    const allowedStatuses = ["Applied", "Interview", "Rejected"];

    const allowedFields = ["company", "position", "status", "interviewDate"];

    const userField = Object.keys(req.body);

    const hasInvalidField = userField.some(
        field => !allowedFields.includes(field)
    );

    if (hasInvalidField) {
        return res.status(400).json({
            message: "Unexpected field provided"
        });
    }

    if (
        typeof company !== "string" ||
        typeof position !== "string" ||
        !company.trim() ||
        !position.trim()
    ) {
        return res.status(400).json({
            message: "Invalid application"
        });
    }

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            message: "Invalid Status"
        });
    }

    if (
        interviewDate !== undefined &&
        interviewDate !== null &&
        (
            typeof interviewDate !== "string" ||
            interviewDate.trim() === "" ||
            Number.isNaN(Date.parse(interviewDate))
        )
    ) {
        return res.status(400).json({
            message: "Invalid interview date"
        });
    }

    next();
};

module.exports = validateApplication;