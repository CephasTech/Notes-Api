const apiBase = '';
const statusMessage = document.getElementById('statusMessage');
const categoryList = document.getElementById('categoryList');
const noteList = document.getElementById('noteList');
const categoryForm = document.getElementById('categoryForm');
const noteForm = document.getElementById('noteForm');
const categoryFilter = document.getElementById('categoryFilter');
const refreshCategories = document.getElementById('refreshCategories');
const refreshNotes = document.getElementById('refreshNotes');

let categories = [];
let notes = [];

const showStatus = (message, isError = false) => {
  statusMessage.textContent = message;
  statusMessage.style.color = isError ? '#b91c1c' : '#047857';
  if (message) {
    setTimeout(() => {
      if (statusMessage.textContent === message) {
        statusMessage.textContent = '';
      }
    }, 3200);
  }
};

const fetchCategories = async () => {
  try {
    const response = await fetch(`${apiBase}/categories`);
    if (!response.ok) throw new Error('Could not fetch categories.');
    categories = await response.json();
    renderCategories();
    renderCategoryFilter();
  } catch (error) {
    showStatus(error.message, true);
  }
};

const fetchNotes = async () => {
  try {
    const categoryId = categoryFilter.value;
    const url = categoryId
      ? `${apiBase}/notes?categoryId=${categoryId}`
      : `${apiBase}/notes`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Could not fetch notes.');
    notes = await response.json();
    renderNotes();
  } catch (error) {
    showStatus(error.message, true);
  }
};

const renderCategories = () => {
  categoryList.innerHTML = '';
  if (!categories.length) {
    categoryList.innerHTML =
      '<div class="empty-state">No categories yet.</div>';
    return;
  }

  categories.forEach(category => {
    const categoryCard = document.createElement('div');
    categoryCard.className = 'category-card';
    categoryCard.innerHTML = `
      <div>
        <h3>${category.name}</h3>
        <p>${category.description || 'No description.'}</p>
      </div>
      <div class="category-meta">
        <span>ID: ${category.id}</span>
        <button class="small-button" data-id="${category.id}">Delete</button>
      </div>
    `;
    const deleteButton = categoryCard.querySelector('button');
    deleteButton.addEventListener('click', () => deleteCategory(category.id));
    categoryList.appendChild(categoryCard);
  });
};

const renderCategoryFilter = () => {
  const select = categoryFilter;
  const noteCategorySelect = noteForm.elements.categoryId;

  select.innerHTML = '<option value="">All categories</option>';
  noteCategorySelect.innerHTML = '<option value="">Uncategorized</option>';

  categories.forEach(category => {
    const option = document.createElement('option');
    option.value = category.id;
    option.textContent = category.name;
    select.appendChild(option);

    const option2 = option.cloneNode(true);
    noteCategorySelect.appendChild(option2);
  });
};

const renderNotes = () => {
  noteList.innerHTML = '';
  if (!notes.length) {
    noteList.innerHTML =
      '<div class="empty-state">No notes found. Create one above.</div>';
    return;
  }

  notes.forEach(note => {
    const category = categories.find(item => item.id === note.categoryId);
    const noteCard = document.createElement('div');
    noteCard.className = 'note-card';
    noteCard.innerHTML = `
      <h3>${note.title}</h3>
      <p>${note.content}</p>
      <div class="note-meta">
        <span>${category ? category.name : 'Uncategorized'}</span>
        <span>${new Date(note.createdAt).toLocaleString()}</span>
      </div>
      <div class="card-actions">
        <button class="small-button" data-id="${note.id}">Delete Note</button>
      </div>
    `;
    noteCard
      .querySelector('button')
      .addEventListener('click', () => deleteNote(note.id));
    noteList.appendChild(noteCard);
  });
};

const deleteCategory = async categoryId => {
  if (
    !confirm(
      'Delete this category? Notes in this category will become uncategorized.',
    )
  )
    return;
  try {
    const response = await fetch(`${apiBase}/categories/${categoryId}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Could not delete category.');
    showStatus('Category removed.');
    await fetchCategories();
    await fetchNotes();
  } catch (error) {
    showStatus(error.message, true);
  }
};

const deleteNote = async noteId => {
  if (!confirm('Delete this note?')) return;
  try {
    const response = await fetch(`${apiBase}/notes/${noteId}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Could not delete note.');
    showStatus('Note removed.');
    await fetchNotes();
  } catch (error) {
    showStatus(error.message, true);
  }
};

categoryForm.addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.target;
  const formData = new FormData(form);
  const payload = {
    name: formData.get('name').trim(),
    description: formData.get('description').trim(),
  };

  try {
    const response = await fetch(`${apiBase}/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Could not create category.');
    }
    form.reset();
    showStatus('Category created successfully.');
    await fetchCategories();
  } catch (error) {
    showStatus(error.message, true);
  }
});

noteForm.addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.target;
  const formData = new FormData(form);
  const payload = {
    title: formData.get('title').trim(),
    content: formData.get('content').trim(),
    categoryId: formData.get('categoryId') || null,
  };

  if (!payload.title || !payload.content) {
    showStatus('Title and content are required.', true);
    return;
  }

  try {
    const response = await fetch(`${apiBase}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Could not create note.');
    }
    form.reset();
    showStatus('Note created successfully.');
    await fetchNotes();
  } catch (error) {
    showStatus(error.message, true);
  }
});

categoryFilter.addEventListener('change', fetchNotes);
refreshCategories.addEventListener('click', fetchCategories);
refreshNotes.addEventListener('click', fetchNotes);

const initialize = async () => {
  await fetchCategories();
  await fetchNotes();
};

initialize();
