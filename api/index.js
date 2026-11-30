import app, { connectDB } from "../Server/server.js";

export default async function handler(req, res) {
  try {
    await connectDB();
  } catch (err) {
    console.error("Serverless handler DB connection error:", err);
  }
  return app(req, res);
}
