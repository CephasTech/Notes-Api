const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

const categories = [
  { id: 1, name: 'Work', description: 'Work-related notes' },
  { id: 2, name: 'Personal', description: 'Personal reminders and ideas' },
  { id: 3, name: 'Shopping', description: 'Lists and shopping items' },
];

const notes = [
  { id: 1, title: 'Express setup', content: 'Create an Express API for notes with categories.', categoryId: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 2, title: 'Buy groceries', content: 'Milk, eggs, bread, coffee.', categoryId: 3, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 3, title: 'Daily journal', content: 'Write down what happened today.', categoryId: 2, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

let nextNoteId = notes.length + 1;
let nextCategoryId = categories.length + 1;

const findCategoryById = (id) => categories.find((category) => category.id === Number(id));
const findNoteById = (id) => notes.find((note) => note.id === Number(id));

app.get('/', (req, res) => {
  res.json({ message: 'Notes API with Categories is running.' });
});

app.get('/categories', (req, res) => {
  const includeNotes = req.query.includeNotes === 'true';
  const result = categories.map((category) => {
    const item = { ...category };
    if (includeNotes) {
      item.notes = notes.filter((note) => note.categoryId === category.id);
    }
    return item;
  });
  res.json(result);
});

app.get('/categories/:id', (req, res) => {
  const category = findCategoryById(req.params.id);
  if (!category) {
    return res.status(404).json({ error: 'Category not found.' });
  }
  const categoryNotes = notes.filter((note) => note.categoryId === category.id);
  res.json({ ...category, notes: categoryNotes });
});

app.post('/categories', (req, res) => {
  const { name, description } = req.body;
  if (!name || typeof name !== 'string') {
    return res.status(400).json({ error: 'Category name is required and must be a string.' });
  }
  const newCategory = {
    id: nextCategoryId++,
    name: name.trim(),
    description: description ? String(description).trim() : '',
  };
  categories.push(newCategory);
  res.status(201).json(newCategory);
});

app.put('/categories/:id', (req, res) => {
  const category = findCategoryById(req.params.id);
  if (!category) {
    return res.status(404).json({ error: 'Category not found.' });
  }
  const { name, description } = req.body;
  if (name) {
    category.name = String(name).trim();
  }
  if (description !== undefined) {
    category.description = String(description).trim();
  }
  res.json(category);
});

app.delete('/categories/:id', (req, res) => {
  const categoryIndex = categories.findIndex((category) => category.id === Number(req.params.id));
  if (categoryIndex === -1) {
    return res.status(404).json({ error: 'Category not found.' });
  }
  categories.splice(categoryIndex, 1);
  notes.forEach((note) => {
    if (note.categoryId === Number(req.params.id)) {
      note.categoryId = null;
    }
  });
  res.status(204).send();
});

app.get('/notes', (req, res) => {
  const { categoryId } = req.query;
  let result = notes;
  if (categoryId) {
    result = result.filter((note) => note.categoryId === Number(categoryId));
  }
  res.json(result);
});

app.get('/notes/:id', (req, res) => {
  const note = findNoteById(req.params.id);
  if (!note) {
    return res.status(404).json({ error: 'Note not found.' });
  }
  res.json(note);
});

app.post('/notes', (req, res) => {
  const { title, content, categoryId } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: 'Note title and content are required.' });
  }
  if (categoryId !== undefined && categoryId !== null && !findCategoryById(categoryId)) {
    return res.status(400).json({ error: 'Category ID is invalid.' });
  }
  const newNote = {
    id: nextNoteId++,
    title: String(title).trim(),
    content: String(content).trim(),
    categoryId: categoryId !== undefined ? (categoryId === null ? null : Number(categoryId)) : null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  notes.push(newNote);
  res.status(201).json(newNote);
});

app.put('/notes/:id', (req, res) => {
  const note = findNoteById(req.params.id);
  if (!note) {
    return res.status(404).json({ error: 'Note not found.' });
  }
  const { title, content, categoryId } = req.body;
  if (categoryId !== undefined && categoryId !== null && !findCategoryById(categoryId)) {
    return res.status(400).json({ error: 'Category ID is invalid.' });
  }
  if (title) note.title = String(title).trim();
  if (content) note.content = String(content).trim();
  if (categoryId !== undefined) note.categoryId = categoryId === null ? null : Number(categoryId);
  note.updatedAt = new Date().toISOString();
  res.json(note);
});

app.delete('/notes/:id', (req, res) => {
  const noteIndex = notes.findIndex((note) => note.id === Number(req.params.id));
  if (noteIndex === -1) {
    return res.status(404).json({ error: 'Note not found.' });
  }
  notes.splice(noteIndex, 1);
  res.status(204).send();
});

app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});

app.listen(PORT, () => {
  console.log(`Notes API with Categories is listening on http://localhost:${PORT}`);
});
