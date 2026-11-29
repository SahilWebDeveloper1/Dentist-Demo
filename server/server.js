import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv'
import connectDB from './config/db.js';
import { AppError } from "./utils/AppError.js"
import helmet from 'helmet'

dotenv.config()

connectDB()

const app = express();

const corsOption = {
    origin: [process.env.FRONTEND_URL],
    credentials: true,
}

app.use(helmet());

// Middleware
app.use(cors(corsOption));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'OK' });
});

// Routes
app.get('/', (req, res) => {
    res.status(201).send("Server is running")
})

// 404 for unmatched routes
app.use((req, res, next) => {
    next(new AppError(`Cannot find ${req.originalUrl}`, 404));
});

// Global Error Handler
app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        success: false,
        message: err.message || 'Internal Server Error',
    });
});

app.listen(process.env.PORT, () => {
    console.log(`Server is running on http://localhost:${process.env.PORT}`);
});

export default app;