import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./db/index.js";
import fs from "fs";
import path from "path";

dotenv.config({
  path: "./.env",
});

const port = process.env.PORT || 8000;

// Ensure upload directory exists
const imagesDir = path.resolve("public/images");
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error", err);
    process.exit(1);
  });
