import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import routes from "./routes.js";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";

const app = express();
app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "same-origin");
  res.setHeader("X-Frame-Options", "DENY");
  next();
});
app.use(
  cors({
    origin: (process.env.CORS_ORIGIN || "http://localhost:3001").split(","),
    credentials: true,
  }),
);
app.use(express.json({ limit: "6mb" }));
app.use(cookieParser());
app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.use(routes);
app.use(notFound);
app.use(errorHandler);
const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`API Aurea Park rodando na porta ${port}`));
export default app;
