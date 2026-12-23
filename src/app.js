import express from "express";
import postsRouter from "./routes/posts.routes.js";

const app = express();
app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({
    data: {
      status: "ok",
      env: process.env.NODE_ENV || "development",
      uptime: process.uptime(),
    },
  });
});

app.use("/api/v1/posts", postsRouter);

app.use((req, res) => {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: `Route ${req.method} ${req.originalUrl} not found`,
    },
  });
});

export default app;
