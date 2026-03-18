import cookieParser from "cookie-parser";
import dotenv from "dotenv";
dotenv.config({ path: `.env` });

import express from "express";
import cors from "cors";
import authRouter from "./auth";
import userRouter from "./user";

const app = express();

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const allowedOrigins = ["http://localhost:3000", "http://192.168.226.63"];

// Enable CORS for frontend
app.use(
  cors({
    origin: function (origin, callback) {
      // allow requests with no origin (like Postman or curl)
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) === -1) {
        const msg =
          "The CORS policy for this site does not allow access from the specified Origin.";
        return callback(new Error(msg), false);
      }
      return callback(null, true);
    }, // Your frontend URL
    credentials: true, // Allow cookies
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// auth endpoint
app.use("/auth", authRouter);

// user endpoint
app.use("/user", userRouter);


const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`✅ Backend running at http://localhost:${port}/`);
 });

module.exports = app;
