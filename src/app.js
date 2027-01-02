import express from "express";
import postsRouter from "./routes/posts.routes.js";
import helmet from "helmet";
import cors from "cors";
import requestId from "./middlewares/requestId.js";
import logger from "./middlewares/logger.js";

const app = express();
app.use(requestId);

app.use(logger);

app.use(helmet());

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json({ limit: "16kb" }));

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
