import express from "express";
import dotenv from "dotenv/config";
import mongoose from "mongoose";
import path from "path";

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

app.set("view engine", "ejs");
app.set("views", path.resolve("views"));
app.use(express.static(path.resolve("public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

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
    const todos = await Todo.find().sort({ date: -1 });
    res.render("home", { todos });
  } catch (error) {
    res.status(500).send(error.message);
  }
});

app.post("/todo", async (req, res) => {
  try {
    await Todo.create({
      title: req.body.title,
      description: req.body.description,
    });
    res.redirect("/");
  } catch (error) {
    res.status(500).send(error.message);
  }
});

app.post("/todo/:id", async (req, res) => {
  try {
    await Todo.findByIdAndUpdate(req.params.id, {
      title: req.body.title,
      description: req.body.description,
    });
    res.redirect("/");
  } catch (error) {
    res.status(500).send(error.message);
  }
});

app.delete("/todo/:id", async (req, res) => {
  try {
    await Todo.findByIdAndDelete(req.params.id);
    res.json({ success: true });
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
