import { useEffect, useMemo, useState } from "react";
import {
  Container,
  Typography,
  TextField,
  Button,
  Card,
  CardActions,
  CardContent,
  Box,
  Stack,
  Grid,
  CssBaseline,
} from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import "./App.css";

const darkTheme = createTheme({
  palette: {
    mode: "dark",
    background: {
      default: "#111",
      paper: "#181818",
    },
  },
});

function PostCard({ post, onEdit, onDelete }) {
  const { _id, tittle, author, body, date } = post;
  const prettyDate = date ? new Date(date).toLocaleString() : "";

  return (
    <Card
      variant="outlined"
      sx={{
        height: 230,                
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.paper",
      }}
    >
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h6" noWrap>
          {tittle}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 1 }}
          noWrap
        >
          by {author} {prettyDate && `on ${prettyDate}`}
        </Typography>

        {/* Body con scroll interno */}
        <Box
          sx={{
            maxHeight: 120,
            overflowY: "auto",
            pr: 1,
          }}
        >
          <Typography variant="body2">{body}</Typography>
        </Box>
      </CardContent>

      <CardActions>
        <Button size="small" onClick={() => onEdit(post)}>
          EDIT
        </Button>
        <Button
          size="small"
          color="error"
          onClick={() => onDelete(_id)}
        >
          DELETE
        </Button>
      </CardActions>
    </Card>
  );
}

function AppInner() {
  const [posts, setPosts] = useState([]);
  const [form, setForm] = useState({ tittle: "", author: "", body: "" });
  const [editingId, setEditingId] = useState(null); 
  const [sortAsc, setSortAsc] = useState(true);

  const fetchPosts = async () => {
    try {
      const res = await fetch("/posts");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setPosts(data);
    } catch (err) {
      console.error(err);
      alert("Error fetching posts");
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const sortedPosts = useMemo(() => {
    const copy = [...posts];
    copy.sort((a, b) => {
      const ta = a.tittle || "";
      const tb = b.tittle || "";
      const cmp = ta.localeCompare(tb);
      return sortAsc ? cmp : -cmp;
    });
    return copy;
  }, [posts, sortAsc]);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const resetForm = () => {
    setForm({ tittle: "", author: "", body: "" });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.tittle.trim().length < 3) {
      alert("Title must be at least 3 characters");
      return;
    }

    try {
      if (!editingId) {
        const res = await fetch("/posts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (!res.ok) throw new Error("Create failed");
      } else {
        const res = await fetch(`/posts/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (!res.ok) throw new Error("Update failed");
      }

      resetForm();
      fetchPosts();
    } catch (err) {
      console.error(err);
      alert("Error saving post");
    }
  };

  const startEdit = (post) => {
    setEditingId(post._id);
    setForm({
      tittle: post.tittle || "",
      author: post.author || "",
      body: post.body || "",
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this post?")) return;
    try {
      const res = await fetch(`/posts/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      fetchPosts();
    } catch (err) {
      console.error(err);
      alert("Error deleting post");
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h3" align="center" gutterBottom>
        Blog Posts
      </Typography>

      {/* BLOQUE FIJO: ADD / EDIT POST */}
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          mb: 4,
          p: 3,
          borderRadius: 3,
          bgcolor: "background.paper",
          boxShadow: 4,
        }}
      >
        <Typography variant="h6" align="center" gutterBottom>
          {editingId ? "Edit Post" : "Add Post"}
        </Typography>

        <Stack spacing={2}>
          <TextField
            label="Title"
            name="tittle"
            required
            fullWidth
            value={form.tittle}
            onChange={handleFormChange}
          />
          <TextField
            label="Author"
            name="author"
            required
            fullWidth
            value={form.author}
            onChange={handleFormChange}
          />
          <TextField
            label="Body"
            name="body"
            required
            fullWidth
            multiline
            minRows={3}
            value={form.body}
            onChange={handleFormChange}
          />

          <Button type="submit" variant="contained" fullWidth>
            {editingId ? "Save Changes" : "Add Post"}
          </Button>

          {editingId && (
            <Button
              type="button"
              variant="outlined"
              fullWidth
              onClick={resetForm}
            >
              Discard Changes
            </Button>
          )}
        </Stack>
      </Box>

      {/* Botones de sort */}
      <Box sx={{ mb: 2 }}>
        <Button
          variant={sortAsc ? "contained" : "outlined"}
          sx={{ mr: 1 }}
          onClick={() => setSortAsc(true)}
        >
          Sort Ascending
        </Button>
        <Button
          variant={!sortAsc ? "contained" : "outlined"}
          onClick={() => setSortAsc(false)}
        >
          Sort Descending
        </Button>
      </Box>

      {/* GRID DE POSTS: 3 POR FILA, TODAS MISMA ALTURA */}
      {sortedPosts.length > 0 ? (
        <Grid container spacing={2}>
          {sortedPosts.map((p) => (
            <Grid item xs={12} sm={6} md={4} key={p._id}>
              <PostCard post={p} onEdit={startEdit} onDelete={handleDelete} />
            </Grid>
          ))}
        </Grid>
      ) : (
        <Typography>No posts available.</Typography>
      )}
    </Container>
  );
}

function App() {
  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <AppInner />
    </ThemeProvider>
  );
}

export default App;
