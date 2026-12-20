const prisma = require('../config/prismaClient');
const AppError = require("../utils/AppError");



const getApplications = async (req, res) => {

    const status = req.query.status;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    if (
        !Number.isInteger(page) ||
        !Number.isInteger(limit) ||
        page < 1 ||
        limit < 1 ||
        limit > 100
    ) {
        throw new AppError("Invalid pagination values", 400);
    }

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
    if (!Number.isInteger(id) || id < 1) {
        throw new AppError("Invalid application ID", 400);
    }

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
            userId: req.user.userId,
            interviewDate: req.body.interviewDate
                ? new Date(req.body.interviewDate)
                : null
        }
    });

    res.status(201).json({
        message: "Applications created successfully",
        data: newApplication
    });
};



const putApplication = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        throw new AppError("Invalid application ID", 400);
    }

    const result = await prisma.application.updateMany({
        where: {
            id: id,
            userId: req.user.userId
        },
        data: {
            company: req.body.company,
            position: req.body.position,
            status: req.body.status,
            interviewDate: req.body.interviewDate
                ? new Date(req.body.interviewDate)
                : null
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
    if (!Number.isInteger(id) || id < 1) {
        throw new AppError("Invalid application ID", 400);
    }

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
    if (!Number.isInteger(id) || id < 1) {
        throw new AppError("Invalid application ID", 400);
    }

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

const getApplicationStats = async (req, res) => {

    const userId = req.user.userId;

    const [totalApplications, statusStats] = await prisma.$transaction([

        prisma.application.count({
            where: {
                userId
            }
        }),

        prisma.application.groupBy({
            by: ["status"],
            where: {
                userId
            },
            _count: {
                status: true
            }
        })

    ]);

    const stats = {
        Applied: 0,
        Interview: 0,
        Rejected: 0
    };

    statusStats.forEach((item) => {
        stats[item.status] = item._count.status;
    });

    res.json({
        message: "Application statistics fetched successfully",
        data: {
            totalApplications,
            statusCounts: stats
        }
    });

};

const getDailyAnalytics = async (req, res) => {

    const userId = req.user.userId;

    const applications = await prisma.application.findMany({
        where: {
            userId
        },
        select: {
            appliedDate: true
        },
        orderBy: {
            appliedDate: "asc"
        }
    });

    const dailyStats = {};

    applications.forEach((application) => {

        const date = application.appliedDate;

        const year = date.getUTCFullYear();
        const month = String(date.getUTCMonth() + 1).padStart(2, "0");
        const day = String(date.getUTCDate()).padStart(2, "0");

        const key = `${year}-${month}-${day}`;

        dailyStats[key] = (dailyStats[key] || 0) + 1;

    });

    const analytics = Object.entries(dailyStats).map(
        ([date, count]) => ({
            date,
            count
        })
    );

    res.json({
        message: "Daily analytics fetched successfully",
        data: analytics
    });

};

const getUpcomingInterviews = async (req, res) => {

    const userId = req.user.userId;

    const upcomingInterviews = await prisma.application.findMany({

        where: {
            userId,
            status: "Interview",
            interviewDate: {
                gte: new Date()
            }
        },

        orderBy: {
            interviewDate: "asc"
        },

        select: {
            id: true,
            company: true,
            position: true,
            status: true,
            interviewDate: true
        }

    });

    res.json({
        message: "Upcoming interviews fetched successfully",
        count: upcomingInterviews.length,
        data: upcomingInterviews
    });

};

module.exports = {
    getApplications,
    getApplicationById,
    createApplications,
    putApplication,
    patchApplication,
    deleteApplication,
    getApplicationStats,
    getDailyAnalytics,
    getUpcomingInterviews
};