const prisma = require('../config/prismaClient');
const AppError = require("../utils/AppError");



const getApplications = async (req, res) => {

    const status = req.query.status;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const sortBy = req.query.sortBy || "createdAt";
    const order = req.query.order || "desc";

    const allowedSortFields = [
        "createdAt",
        "updatedAt",
        "appliedDate",
        "company",
        "position",
        "status"
    ];

    if (!allowedSortFields.includes(sortBy)) {
        throw new AppError("Invalid sorting field", 400);
    }

    if (!["asc", "desc"].includes(order)) {
        throw new AppError("Invalid sorting order", 400);
    }

    const skip = (page - 1) * limit;

    // Filter by logged-in user
    const where = {
        userId: req.user.userId,
        ...(status && { status })
    };

    const [applications, totalApplications] = await prisma.$transaction([

        prisma.application.findMany({
            where,
            skip,
            take: limit,
            orderBy: {
                [sortBy]: order
            }
        }),

        prisma.application.count({
            where
        })

    ]);

    res.json({
        message: "Required applications are fetched",
        page,
        limit,
        count: applications.length,
        data: applications,
        totalApplications,
        totalPages: Math.ceil(totalApplications / limit)
    });
};




const getApplicationById = async (req, res) => {

    const id = Number(req.params.id);

    const application = await prisma.application.findFirst({
        where: {
            id: id,
            userId: req.user.userId
        }
    });

    if (!application) {
        throw new AppError("Application not found", 404);
    }

    res.json({
        message: "Application by ID",
        data: application
    });
};



const createApplications = async (req, res) => {

    const newApplication = await prisma.application.create({
        data: {
            company: req.body.company,
            position: req.body.position,
            status: req.body.status,
            userId: req.user.userId
        }
    });

    res.status(201).json({
        message: "Applications created successfully",
        data: newApplication
    });
};



const putApplication = async (req, res) => {
    const id = Number(req.params.id);

    const result = await prisma.application.updateMany({
        where: {
            id: id,
            userId: req.user.userId
        },
        data: {
            company: req.body.company,
            position: req.body.position,
            status: req.body.status
        }
    });

    if (result.count === 0) {
        throw new AppError("Application not found", 404);
    }

    const updatedApplication = await prisma.application.findFirst({
        where: {
            id: id,
            userId: req.user.userId
        }
    });

    res.json({
        message: "Application updated successfully",
        data: updatedApplication
    });
};

const patchApplication = async (req, res) => {
    const id = Number(req.params.id);

    const result = await prisma.application.updateMany({
        where: {
            id: id,
            userId: req.user.userId
        },
        data: req.body
    });

    if (result.count === 0) {
        throw new AppError("Application not found", 404);
    }

    const updatedApplication = await prisma.application.findFirst({
        where: {
            id: id,
            userId: req.user.userId
        }
    });

    res.json({
        message: "Application field updated successfully",
        data: updatedApplication
    });
};  

const deleteApplication = async (req, res) => {
    const id = Number(req.params.id);

    const result = await prisma.application.deleteMany({
        where: {
            id: id,
            userId: req.user.userId
        }
    });

    if (result.count === 0) {
        throw new AppError("Application not found", 404);
    }

    res.json({
        message: "Application deleted successfully"
    });
};



module.exports = {
    getApplications,
    getApplicationById,
    createApplications,
    putApplication,
    patchApplication,
    deleteApplication
};