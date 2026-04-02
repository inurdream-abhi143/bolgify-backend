import app from "./app.js";
import dotenv from "dotenv";
import { connectDb } from "./utils/connectDb.js";

dotenv.config();

const PORT = process.env.PORT || 3000;

const start = async () => {
  await connectDb();
  app.listen(PORT, () => {
    console.log("Server is running on port " + PORT);
  });
};

start();
