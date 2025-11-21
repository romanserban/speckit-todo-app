const fs = require('fs');
const path = require('path');

const defaultDataFile = process.env.TODO_DATA_FILE
  ? path.resolve(process.env.TODO_DATA_FILE)
  : path.resolve(__dirname, '..', 'todos.json');

function loadTodos(dataFile = defaultDataFile) {
  if (!fs.existsSync(dataFile)) {
    return [];
  }

  try {
    const data = fs.readFileSync(dataFile, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Failed to read todos file. Resetting to empty list.', err);
    return [];
  }
}

function saveTodos(todos, dataFile = defaultDataFile) {
  fs.writeFileSync(dataFile, JSON.stringify(todos, null, 2));
}

function nextId(todos) {
  return todos.reduce((max, t) => Math.max(max, t.id || 0), 0) + 1;
}

function addTodo(text, dataFile = defaultDataFile) {
  if (!text || !text.trim()) {
    return { error: 'Please provide todo text.', todos: loadTodos(dataFile) };
  }

  const todos = loadTodos(dataFile);
  const todo = { id: nextId(todos), text: text.trim(), done: false };
  todos.push(todo);
  saveTodos(todos, dataFile);
  return { todo, todos };
}

function toggleTodo(id, dataFile = defaultDataFile) {
  const todos = loadTodos(dataFile);
  const todo = todos.find((t) => t.id === id);

  if (!todo) {
    return { error: `Todo with id ${id} not found.`, todos };
  }

  todo.done = !todo.done;
  saveTodos(todos, dataFile);
  return { todo, todos };
}

function deleteTodo(id, dataFile = defaultDataFile) {
  const todos = loadTodos(dataFile);
  const index = todos.findIndex((t) => t.id === id);

  if (index === -1) {
    return { error: `Todo with id ${id} not found.`, todos };
  }

  const [removed] = todos.splice(index, 1);
  saveTodos(todos, dataFile);
  return { todo: removed, todos };
}

module.exports = {
  defaultDataFile,
  loadTodos,
  saveTodos,
  addTodo,
  toggleTodo,
  deleteTodo,
};
