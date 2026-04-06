import express from "express";

import { loginController } from "../controllers/authController.js";
// import ActivityLog from "../models/ActivityLog.js";

const authRouter = express.Router();

//  for login

authRouter.post("/login", loginController );

// for registration
authRouter.post("/signup", );

export default authRouter;
