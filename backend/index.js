require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { initSequelize, getMssqlPool } = require("./config/db");
const db = require("./models");
const syncService = require("./services/syncservice");

const app = express();

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5000",
  "http://localhost:5001",
  process.env.FRONTEND_URL, // Render frontend domain
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

app.options(/.*/, cors());

/* ---------- Body parsers ---------- */
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

app.get("/", (req, res) =>
  res.json({ success: true, message: "Lena Wellness API is running" }),
);

/* ---------- Mount routes (called AFTER models are initialized) ---------- */
function mountRoutes() {
  // These requires must happen here, not at the top of the file,
  // because they pull in controllers/middleware that read db models.
  const makeMemberRoutes = require("./routes/membershiproute");

  app.use("/api/auth", require("./routes/authRoutes"));
  app.use("/api/modules", require("./routes/moduleroute"));
  app.use("/api", require("./routes/webroute"));
  app.use("/api", require("./routes/securityroute"));
  app.use("/api", require("./routes/reservationroute"));
  app.use("/api/sms", require("./routes/smsconfigurationroute"));
  app.use("/api/sms/templates", require("./routes/smstemplateroute"));
  app.use("/api", makeMemberRoutes(db));

  /* ---------- Error handler (must be LAST) ---------- */
  app.use((err, req, res, next) => {
    console.error("Unhandled error:", err);
    res.status(500).json({ success: false, message: err.message });
  });
}

const startServer = async () => {
  try {
    // 1. Connect to MySQL
    const sequelize = await initSequelize();

    console.log("✅ MySQL database connected");

    // 2. Initialize models
    db.initModels(sequelize);

    console.log("✅ Models initialized");

    // 3. Bind synchronization models
    syncService.bindModels(db);

    // 4. Synchronize models
    await sequelize.sync({
      force: false,
      alter: false,
    });

    console.log("✅ Models synchronized");

    // 5. Seed security data
    try {
      console.log("⏳ Seeding security data...");

      const seedSecurityData = require("./models/seeddata/moduleseed");

      await seedSecurityData();

      console.log("✅ Security data seeded");
    } catch (error) {
      console.error("❌ Security seeding failed:", error.message);
    }

    // 6. Mount routes
    mountRoutes();

    // 7. Start HTTP server BEFORE optional SQL Server sync
    const PORT = Number(process.env.PORT) || 5001;

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });

    // 8. Run SQL Server synchronization in background
    const SYNC_INTERVAL = Number(process.env.SYNC_INTERVAL_MS) || 60000;

    let running = false;

    const runSync = async () => {
      if (running) return;

      running = true;

      try {
        await getMssqlPool();

        const result = await syncService.pullMembers();

        console.log(`✅ Member sync completed: pulled=${result.pulled}`);
      } catch (error) {
        console.error("❌ Background member sync failed:", error.message);
      } finally {
        running = false;
      }
    };

    // Initial background sync
    runSync();

    // Repeat synchronization
    setInterval(runSync, SYNC_INTERVAL);
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
