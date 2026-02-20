const app = require("./app");
const http = require("http");
const { Server } = require("socket.io");
const connectDatabase = require("./config/database");
const { PORT } = require("./config/constants");

// Connect DB
connectDatabase();

// Create HTTP server
const server = http.createServer(app);

// Attach socket.io
const io = new Server(server, {
  cors: { origin: "*" },
});

app.set("io", io);

// Socket connection
io.on("connection", (socket) => {
  console.log("🔌 Client connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("❌ Client disconnected:", socket.id);
  });
});

// Start server (ONLY ONCE)
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📁 Environment: ${process.env.NODE_ENV}`);
  console.log(`🔗 API: http://localhost:${PORT}/api/v1`);
  console.log(`🏠 Home: http://localhost:${PORT}`);
});

// Handle unhandled promise rejection
process.on("unhandledRejection", (err) => {
  console.error("❌ Unhandled Rejection:", err.message);
  server.close(() => process.exit(1));
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("👋 SIGTERM received. Shutting down...");
  server.close(() => console.log("💥 Process terminated"));
});

module.exports = server;
