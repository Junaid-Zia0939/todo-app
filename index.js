import express from "express";
import dotenv from "dotenv/config";
import mongoose from "mongoose";

// instantiate express
const app = express();
const PORT = process.env.PORT || 3000;

let dbConnection;

async function connectToDatabase() {
  if (mongoose.connection.readyState === 1) return;

  if (!dbConnection) {
    dbConnection = mongoose.connect(process.env.MONGO_URI).catch((error) => {
      dbConnection = null;
      throw error;
    });
  }

  await dbConnection;
}

const todoSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    default: "",
    trim: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

const Todo = mongoose.models.Todo || mongoose.model("Todo", todoSchema);

// config ejs & static files
app.set("view engine", "ejs");
app.use(express.static("public"));

// ensure database connection before handling routes
app.use(async (req, res, next) => {
  try {
    await connectToDatabase();
    next();
  } catch (error) {
    console.error("Database connection failed:", error.message);
    res.status(500).send("Database connection failed");
  }
});

app.get("/", async (req, res) => {
  try {
    const todo = {
      title: "Some todo",
      description: "Some description",
    };

    await Todo.create(todo);
    res.json("todo created");
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

if (process.env.VERCEL !== "1") {
  app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

export default app;