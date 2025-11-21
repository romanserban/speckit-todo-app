const {
  loadTodos,
  addTodo,
  toggleTodo,
  deleteTodo,
} = require('./todoService');

function printUsage() {
  console.log('Usage:');
  console.log('  node src/cli.js list');
  console.log('  node src/cli.js add "<task>"');
  console.log('  node src/cli.js toggle <id>');
  console.log('  node src/cli.js delete <id>');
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

function main() {
  const [, , command, ...args] = process.argv;

  switch (command) {
    case 'list':
      listTodos(loadTodos());
      break;
    case 'add':
      const addResult = addTodo(args.join(' '));
      if (addResult.error) {
        console.log(addResult.error);
        break;
      }
      console.log(`Added (${addResult.todo.id}): ${addResult.todo.text}`);
      break;
    case 'toggle':
      const toggleResult = toggleTodo(Number(args[0]));
      if (toggleResult.error) {
        console.log(toggleResult.error);
        break;
      }
      console.log(
        `Toggled (${toggleResult.todo.id}): now ${toggleResult.todo.done ? 'done' : 'not done'}.`,
      );
      break;
    case 'delete':
      const deleteResult = deleteTodo(Number(args[0]));
      if (deleteResult.error) {
        console.log(deleteResult.error);
        break;
      }
      console.log(`Deleted (${deleteResult.todo.id}): ${deleteResult.todo.text}`);
      break;
    default:
      printUsage();
  }
}

if (require.main === module) {
  main();
}
