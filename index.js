const fs = require('fs');
const path = require('path');

const DATA_FILE = process.env.TODO_DATA_FILE
  ? path.resolve(process.env.TODO_DATA_FILE)
  : path.join(__dirname, 'todos.json');

function loadTodos() {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }

  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Failed to read todos.json. Resetting to empty list.', err);
    return [];
  }
}

function saveTodos(todos) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2));
}

function printUsage() {
  console.log('Usage:');
  console.log('  node index.js list');
  console.log('  node index.js add "<task>"');
  console.log('  node index.js toggle <id>');
  console.log('  node index.js delete <id>');
}

function listTodos(todos) {
  if (!todos.length) {
    console.log('No todos yet.');
    return;
  }

  todos.forEach((todo) => {
    const status = todo.done ? '[x]' : '[ ]';
    console.log(`${status} ${todo.id}: ${todo.text}`);
  });
}

function addTodo(todos, text) {
  if (!text || !text.trim()) {
    console.log('Please provide todo text.');
    return;
  }

  const nextId = todos.reduce((max, t) => Math.max(max, t.id || 0), 0) + 1;
  const todo = { id: nextId, text: text.trim(), done: false };
  todos.push(todo);
  saveTodos(todos);
  console.log(`Added (${todo.id}): ${todo.text}`);
}

function toggleTodo(todos, id) {
  const todo = todos.find((t) => t.id === id);
  if (!todo) {
    console.log(`Todo with id ${id} not found.`);
    return;
  }

  todo.done = !todo.done;
  saveTodos(todos);
  console.log(`Toggled (${todo.id}): now ${todo.done ? 'done' : 'not done'}.`);
}

function deleteTodo(todos, id) {
  const index = todos.findIndex((t) => t.id === id);
  if (index === -1) {
    console.log(`Todo with id ${id} not found.`);
    return;
  }

  const [removed] = todos.splice(index, 1);
  saveTodos(todos);
  console.log(`Deleted (${removed.id}): ${removed.text}`);
}

function main() {
  const [, , command, ...args] = process.argv;
  const todos = loadTodos();

  switch (command) {
    case 'list':
      listTodos(todos);
      break;
    case 'add':
      addTodo(todos, args.join(' '));
      break;
    case 'toggle':
      toggleTodo(todos, Number(args[0]));
      break;
    case 'delete':
      deleteTodo(todos, Number(args[0]));
      break;
    default:
      printUsage();
  }
}

if (require.main === module) {
  main();
}
