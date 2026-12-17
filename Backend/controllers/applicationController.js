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

    const [applications, totalApplications] = await prisma.$transaction([
    prisma.application.findMany({
        where: status ? { status } : {},
        skip,
        take: limit,
        orderBy: {
            [sortBy]: order
            }
    }),

    prisma.application.count({
        where: status ? { status } : {}
    })
    ]);

    res.json({
        message: "Required applications are fetched",
        page: page,
        limit: limit,
        count: applications.length,
        data: applications,
        totalApplications,
        totalPages: Math.ceil(totalApplications / limit)
    });
};


const getApplicationById = async (req,res) => {
    
    const id = Number(req.params.id);

    const application = await prisma.application.findUnique({
        where: {
            id: id
        }
    });

    if(!application){
        throw new AppError("Application not found",404);
    }
    
    res.json({
        message: "Application by ID",
        data: application
    });
};

const createApplications = async (req,res) => {

    const newApplication = await prisma.application.create({
        data: {
            company: req.body.company,
            position: req.body.position,
            status: req.body.status
        }
    });

    res.status(201).json({
        message: " Applications created successfully ",
        data: newApplication
    });
};


const putApplication = async (req,res) =>{
    const id = Number(req.params.id);

    try{
    const updatedApplication = await prisma.application.update({
        where:{
            id: id
        },

        data:{
            company: req.body.company,
            position: req.body.position,
            status: req.body.status
        }
    });

    res.json({
        message: "Application found",
        data: updatedApplication
    });
    
    } catch (error){
        if(error.code === 'P2025'){
            throw new AppError("Application not found",404);
        }
        throw error;
    }
    
}

const patchApplication = async (req,res) =>{
    const id = Number(req.params.id);

    try{
    const updatedApplication = await prisma.application.update({
        where:{
            id:id
        },

        data: req.body
    });

    res.json({
        message:"Application field updated successfully",
        data: updatedApplication
    });
    } catch (error){
        if(error.code === "P2025"){
            throw new AppError("Application not found",404);
        }
        throw error;
    }

    

};

const deleteApplication = async (req,res) =>{
    const id = Number(req.params.id);

    try{
    await prisma.application.delete({
        where:{
            id:id
        }
    });

        res.json({
            message: "Application deleted successfully"
        });
    
    } catch (error){
        if(error.code === "P2025"){
            throw new AppError("Application not found",404);
        }

        throw error;
    }
};



module.exports = {
    getApplications,
    getApplicationById,
    createApplications,
    putApplication,
    patchApplication,
    deleteApplication
};