import User from "../models/user";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import ActivityLog from "../models/activityLog.js";

const SALT_ROUNDS = process.env.SALT_ROUNDS ? parseInt(process.env.SALT_ROUNDS, 10) : 10;

export const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      // Avoid detailed messages for auth failures to reduce user enumeration risk
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    if (!process.env.JWT_SECRET_KEY) {
      throw new Error('JWT secret is not configured');
    }

    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.role,
        username: user.username,
      },
      process.env.JWT_SECRET_KEY,
      {
        expiresIn: "10h",
      }
    );
    // console.log("Entered email:", email);
    // console.log("User found:", user);
    // console.log("Password entered:", password);
    // console.log("Password match result:", passwordMatch);

    let userInfo = {
      userId: user._id,
      email: user.email,
      username: user.username,
      role: user.role,
      token: token,
    };
    try {
      await ActivityLog.create({
        User: user._id,
        action: "Login",
        targetType: "User",
      });
    } catch (logErr) {
      console.error("Activity log Failed", logErr.message);
    }

    res.status(200).json(userInfo);
  } catch (err) {
    console.error('loginController error', err);
    // 500 for unexpected server errors
    res.status(500).json({ error: err.message });
  }
}


export const signupController = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Basic validation
    if (!username || !email || !password) {
      return res.status(400).json({ message: "username, email and password are required" });
    }

    // Check if email already exists
    const checkEmail = await User.findOne({ email });
    if (checkEmail) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const saltRounds = SALT_ROUNDS;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const newUser = new User({ username, email, password: hashedPassword });
    await newUser.save();
    try {
      await ActivityLog.create({
        User: newUser._id,
        action: "Register",
        targetType: "User",
      });
    } catch (logErr) {
      console.error("Activity Log Failed", logErr.message);
    }
    res.status(201).json(newUser);
  } catch (err) {
    console.error('signupController error', err);
    res.status(500).json({ error: err.message });
  }
}