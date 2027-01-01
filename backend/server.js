const http = require("http");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const { initSocketServer, getIO } = require("./src/realtime/socketHub");
const { corsOriginCallback } = require("./src/config/corsOrigins");
const mongoose = require("mongoose");

dotenv.config({ path: path.join(__dirname, ".env") });

const connectDB = require("./src/config/db");
const { getProducts } = require("./src/controllers/productController");
const { getPublicHomeViewConfig } = require("./src/controllers/homeViewController");
const { getPublicFaqs } = require("./src/controllers/faqController");
const { loginUser, registerUser } = require("./src/controllers/userController");
const { sweepExpiredPendingPayments } = require("./src/controllers/orderController");
const { getStoreInfo } = require("./src/controllers/storeInfoController");
const userRoutes = require("./src/routes/userRoutes");
const orderRoutes = require("./src/routes/orderRoutes");
const productRoutes = require("./src/routes/productRoutes");
const adminRoutes = require("./src/routes/adminRoutes");
const deliveryRoutes = require("./src/routes/deliveryRoutes");
const { notFound, errorHandler } = require("./src/middleware/errorMiddleware");
const { loginLimiter, authLimiter } = require("./src/middleware/rateLimit");

function logFatal(kind, err) {
  console.error(`[${kind}]`, err?.stack || err?.message || err);
}
// A rejected promise is logged and the shop keeps serving. An uncaught exception leaves the process in an
// unknown state, so log it and exit: pm2 (ecosystem.config.cjs) restarts the API straight away.
process.on("unhandledRejection", (err) => logFatal("unhandledRejection", err));
process.on("uncaughtException", (err) => {
  logFatal("uncaughtException", err);
  setTimeout(() => process.exit(1), 200).unref();
});

const app = express();
app.disable("x-powered-by");
// nginx sits in front on EC2: trust its X-Forwarded-For so req.ip is the caller, not the proxy.
app.set("trust proxy", 1);

const corsOptions = {
  origin: corsOriginCallback,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
// Express 5: use a regex path (not '*') so every path answers CORS preflight
app.options(/.*/, cors(corsOptions));

app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
  });
  next();
});

// Image/video uploads and the home page editor send base64 or large JSON; everything else stays small.
const LARGE_BODY_PATHS = /^(\/api)?\/(admin\/(uploads|home-view)|users\/profile\/avatar)(\/|$)/;
const smallJson = express.json({ limit: "1mb" });
const largeJson = express.json({ limit: "15mb" });
// Payment webhooks are HMAC-signed over the exact bytes, so they must reach orderRoutes unparsed (express.raw there).
const RAW_BODY_PATHS = /^(\/api)?\/orders\/(razorpay|youpi)-webhook\/?$/;
app.use((req, res, next) => {
  if (RAW_BODY_PATHS.test(req.path)) return next();
  return (LARGE_BODY_PATHS.test(req.path) ? largeJson : smallJson)(req, res, next);
});
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.get("/", (req, res) => {
  res.json({ message: "E-commerce API is running", ok: true });
});

function healthPayload() {
  const dbOk = mongoose.connection.readyState === 1;
  const socketOk = Boolean(getIO());
  return {
    ok: dbOk,
    db: dbOk ? "connected" : "disconnected",
    socket: socketOk ? "ready" : "not_ready",
    ts: new Date().toISOString(),
  };
}

app.get("/health", (req, res) => {
  const body = healthPayload();
  res.status(body.ok ? 200 : 503).json(body);
});
app.get("/api/health", (req, res) => {
  const body = healthPayload();
  res.status(body.ok ? 200 : 503).json(body);
});

/* Register high-traffic routes directly (reliable on Express 5 + clear for debugging) */
app.get("/products", getProducts);
app.get("/api/products", getProducts);
app.get("/home-view", getPublicHomeViewConfig);
app.get("/api/home-view", getPublicHomeViewConfig);
app.get("/store-info", getStoreInfo);
app.get("/api/store-info", getStoreInfo);
app.get("/faqs", getPublicFaqs);
app.get("/api/faqs", getPublicFaqs);
app.post("/users/register", authLimiter, registerUser);
app.post("/users/login", loginLimiter, loginUser);
app.post("/api/users/register", authLimiter, registerUser);
app.post("/api/users/login", loginLimiter, loginUser);

function mountApi(routePath, router) {
  app.use(routePath, router);
  app.use(`/api${routePath}`, router);
}

mountApi("/users", userRoutes);
mountApi("/orders", orderRoutes);
mountApi("/products", productRoutes);
mountApi("/admin", adminRoutes);
mountApi("/delivery", deliveryRoutes);

app.use("/media", express.static(path.join(__dirname, "../mobile/assets")));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5001;
const bindAddress = process.env.ZEEVAN_LOCAL_ONLY === "1" ? "127.0.0.1" : "0.0.0.0";

/**
 * Razorpay-backed orders are created with status `pending_payment` and a
 * `paymentExpiresAt` timestamp ~30m in the future. This loop flips any
 * abandoned ones to `cancelled` so admin dashboards stay clean.
 */
function startExpiredPaymentSweeper() {
  const interval = setInterval(() => {
    sweepExpiredPendingPayments().catch(() => {});
  }, 60 * 1000);
  if (typeof interval.unref === "function") interval.unref();
  sweepExpiredPendingPayments().catch(() => {});
  return interval;
}

async function start() {
  await connectDB();
  startExpiredPaymentSweeper();
  const httpServer = http.createServer(app);
  initSocketServer(httpServer);
  await new Promise((resolve, reject) => {
    httpServer.once("error", (err) => {
      if (err.code === "EADDRINUSE") {
        reject(new Error(`Port ${PORT} is already in use. Set PORT= in backend/.env to a free port.`));
        return;
      }
      reject(err);
    });
    httpServer.listen(PORT, bindAddress, () => {
      console.log(`Zeevan API on port ${PORT} (listening on ${bindAddress})`);
      console.log("Try: GET http://127.0.0.1:" + PORT + "/products");
      console.log("Live: WebSocket /socket.io");
      resolve();
    });
  });
}

start().catch((err) => {
  console.error("Failed to start:", err.message);
  process.exit(1);
});
