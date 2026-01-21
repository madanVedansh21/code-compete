import "dotenv/config";
import { createServer } from "http";
import app from "./app.js";
import { setupSockets } from "./sockets/index.sockets.js";
import connectDB from "./db/connection.db.js";

const port = process.env.PORT || 8000;
const httpServer = createServer(app);

// Setup Socket.io
setupSockets(httpServer);

// connect to database
connectDB()
  .then(() => {
    httpServer.listen(port, () => {
      console.log(`Server is running at port ${port}`);
    });
  })
  .catch((err) => {
    console.log("MONGO db connection failed !!! ", err);
  });
