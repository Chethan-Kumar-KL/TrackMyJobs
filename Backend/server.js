require('dotenv').config();


const express = require('express');
const app = express();
app.use(express.json());

const logger = require('./middleware/logger');
const applicationRoutes = require("./routes/applicationRoutes");
const errorHandler = require("./middleware/errorHandler");
const notFound = require("./middleware/notFound");
const authRoutes = require('./routes/authRoutes');

app.use('/api/auth', authRoutes);
app.use(logger);

app.get("/api/health",(req,res) => {
    res.json({
        status : true,
        message : "api is healthy"
    }
    );
});

app.get("/api/status",(req,res) => {
    res.json({
        project : "TrackJobs",
        status : "Backend is running",
        version : "1.0"
    }
    );
});
app.get("/api/about",(req,res) => {
    res.json({
        projectName : "TrackJobs",
        Name : "Chethan",
              version : "1.0"
    }
    );
});

app.use('/api/applications',applicationRoutes);
app.use(notFound);
app.use(errorHandler);
const PORT = process.env.PORT || 5000;

app.listen(PORT,()=>{
console.log(`server is running at ${PORT}`);
});

