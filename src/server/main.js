import express from "express";
import ViteExpress from "vite-express";
import mongoose from "mongoose";

mongoose
  .connect("mongodb://127.0.0.1:27017/University")
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));


const PostSchema = new mongoose.Schema({
  tittle: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
  },
  author: {
    type: String,
    required: true,
    trim: true,
  },
  body: {
    type: String,
    required: true,
    trim: true,
    minlength: 5,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  hidden: {
    type: Boolean,
    default: false,
  },
});

const PostModel = mongoose.model("Post", PostSchema);


const app = express();
app.use(express.json()); 

app.get("/hello", (req, res) => {
  res.send("Hello Vite + React!");
});

app.get("/posts", async (req, res) => {
  try {
    const posts = await PostModel.find({});
    res.json(posts);
  } catch (err) {
    console.error("Error fetching posts:", err);
    res.status(500).json({ error: "Error fetching posts" });
  }
});

app.post("/posts", async (req, res) => {
  try {
    const newPost = await PostModel.create(req.body);
    res.status(201).json(newPost);
  } catch (err) {
    console.error("Error creating post:", err);

    if (err.name === "ValidationError") {
      return res.status(400).json({ error: "Validation error", details: err.errors });
    }

    res.status(500).json({ error: "Error creating post" });
  }
});

app.put("/posts/:id", async (req, res) => {
  try {
    const updated = await PostModel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updated) return res.status(404).json({ error: "Post not found" });

    res.json(updated);
  } catch (err) {
    console.error("Error updating post:", err);
    res.status(500).json({ error: "Error updating post" });
  }
});

app.delete("/posts/:id", async (req, res) => {
  try {
    const deleted = await PostModel.findByIdAndDelete(req.params.id);

    if (!deleted) return res.status(404).json({ error: "Post not found" });

    res.json({ message: "Post deleted successfully" });
  } catch (err) {
    console.error("Error deleting post:", err);
    res.status(500).json({ error: "Error deleting post" });
  }
});

ViteExpress.listen(app, 3000, () => {
  console.log("🚀 Server listening at http://localhost:3000");
});
