import "dotenv/config";

const nodeEnv = process.env.NODE_ENV || "development";

const config = {
  port: Number(process.env.PORT) || 3001,
  nodeEnv,
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",
  isProduction: nodeEnv === "production",
};

export default config;
