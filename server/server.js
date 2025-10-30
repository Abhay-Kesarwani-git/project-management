import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { clerkMiddleware, requireAuth } from '@clerk/express'
import { serve } from "inngest/express";
import { inngest, functions } from "./inngest/index.js";

dotenv.config();


const app = express();

const port = process.env.PORT || 5000;

app.use(cors());
app.use(clerkMiddleware())
app.use(express.json());


app.get("/",(req, res) => {
    res.send("Hello from server");
})
app.use("/api/inngest", serve({ client: inngest, functions }));

app.listen(port, () => {
    console.log("Server is running on port", port);
});

