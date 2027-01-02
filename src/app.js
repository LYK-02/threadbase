import express from "express";
import postsRouter from "./routes/posts.routes.js";
import helmet from "helmet";
import cors from "cors";
import requestId from "./middlewares/requestId.js";
import logger from "./middlewares/logger.js";
import config  from "./config/index.js";
import notFound from './middlewares/notFound.js';
import errorHandler from './middlewares/errorHandler.js';

const app = express();
app.use(requestId);

app.use(logger);

app.use(helmet());

app.use(
  cors({
    origin: config.corsOrigin,
    credentials: true,
  }),
);

app.use(express.json({ limit: "16kb" }));

app.get("/health", (req, res) => {
  res.status(200).json({
    data: {
      status: "ok",
      env: config.nodeEnv,
      uptime: process.uptime(),
    },
  });
});

app.use("/api/v1/posts", postsRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
