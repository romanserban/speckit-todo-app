const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const cliPath = path.join(__dirname, '..', 'src', 'cli.js');
const repoRoot = path.join(__dirname, '..');

function runTodo(dataFile, args) {
  const result = spawnSync('node', [cliPath, ...args], {
    cwd: repoRoot,
    env: { ...process.env, TODO_DATA_FILE: dataFile },
    encoding: 'utf8',
  });

  if (result.error) {
    throw result.error;
  }

  assert.strictEqual(result.status, 0, result.stderr || result.stdout);
  return result.stdout.trim();
}

function withTempDataFile(testName, fn) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'todo-test-'));
  const dataFile = path.join(tmpDir, 'todos.json');

  try {
    fn(dataFile);
    console.log(`✓ ${testName}`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

withTempDataFile('add and list shows new todo', (dataFile) => {
  const addOut = runTodo(dataFile, ['add', 'Buy milk']);
  assert.ok(addOut.includes('Added (1): Buy milk'));

  const listOut = runTodo(dataFile, ['list']);
  assert.ok(listOut.includes('[ ] 1: Buy milk'));
});

withTempDataFile('toggle flips done state', (dataFile) => {
  runTodo(dataFile, ['add', 'Finish project']);
  const toggleOut = runTodo(dataFile, ['toggle', '1']);
  assert.ok(toggleOut.includes('now done'));

  const listOut = runTodo(dataFile, ['list']);
  assert.ok(listOut.includes('[x] 1: Finish project'));
});

withTempDataFile('delete removes todo', (dataFile) => {
  runTodo(dataFile, ['add', 'Clean desk']);
  const deleteOut = runTodo(dataFile, ['delete', '1']);
  assert.ok(deleteOut.includes('Deleted (1): Clean desk'));

  const listOut = runTodo(dataFile, ['list']);
  assert.strictEqual(listOut, 'No todos yet.');
});

withTempDataFile('add requires non-empty text', (dataFile) => {
  const out = runTodo(dataFile, ['add', '   ']);
  assert.strictEqual(out, 'Please provide todo text.');

  const listOut = runTodo(dataFile, ['list']);
  assert.strictEqual(listOut, 'No todos yet.');
});

withTempDataFile('toggle and delete handle missing ids', (dataFile) => {
  const toggleOut = runTodo(dataFile, ['toggle', '99']);
  assert.strictEqual(toggleOut, 'Todo with id 99 not found.');

  const deleteOut = runTodo(dataFile, ['delete', '5']);
  assert.strictEqual(deleteOut, 'Todo with id 5 not found.');
});

console.log('All tests passed.');
