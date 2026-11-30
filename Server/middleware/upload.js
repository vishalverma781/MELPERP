import multer from "multer";

// Use memoryStorage so uploads work seamlessly in both serverless (Vercel/AWS Lambda) and local environments without EROFS read-only filesystem errors
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

export default upload;
