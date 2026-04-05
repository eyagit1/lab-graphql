// database.js
const { createRxDatabase } = require('rxdb');
const { getRxStorageMemory } = require('rxdb/plugins/storage-memory');
const { wrappedValidateStorageFactory } = require('rxdb/plugins/validate-ajv');
const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'rxdb-data.json');

// ── Schemas ────────────────────────────────────────────────────
const userSchema = {
  version: 0,
  primaryKey: 'id',
  type: 'object',
  properties: {
    id:       { type: 'string', maxLength: 100 },
    username: { type: 'string' },
  },
  required: ['id', 'username'],
};

const taskSchema = {
  version: 0,
  primaryKey: 'id',
  type: 'object',
  properties: {
    id:          { type: 'string', maxLength: 100 },
    title:       { type: 'string' },
    description: { type: 'string' },
    completed:   { type: 'boolean' },
    duration:    { type: 'integer' },
    userId:      { type: 'string' },
  },
  required: ['id', 'title', 'description', 'completed', 'duration', 'userId'],
};

// ── Load saved data from JSON file ─────────────────────────────
function loadFromFile() {
  if (fs.existsSync(DB_FILE)) {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw);
  }
  return { users: [], tasks: [] };
}

// ── Save data to JSON file ─────────────────────────────────────
async function saveToFile(db) {
  const users = await db.users.find().exec();
  const tasks = await db.tasks.find().exec();
  const data = {
    users: users.map(u => u.toJSON()),
    tasks: tasks.map(t => t.toJSON()),
  };
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// ── Singleton ──────────────────────────────────────────────────
let dbInstance = null;

async function getDatabase() {
  if (dbInstance) return dbInstance;

  const db = await createRxDatabase({
    name: 'taskmanagerdb',
    storage: getRxStorageMemory(),
    multiInstance: false,
  });

  await db.addCollections({
    users: { schema: userSchema },
    tasks: { schema: taskSchema },
  });

  // ── Restore persisted data OR seed fresh data ────────────────
  const saved = loadFromFile();

  if (saved.users.length > 0) {
    // restore from file
    await db.users.bulkInsert(saved.users);
    await db.tasks.bulkInsert(saved.tasks);
    console.log('✅ Data restored from rxdb-data.json');
  } else {
    // first run — seed initial data
    await db.users.bulkInsert([
      { id: '1', username: 'alice' },
      { id: '2', username: 'bob' },
    ]);
    await db.tasks.bulkInsert([
      {
        id: '1',
        title: 'Front-end development for e-commerce websites',
        description: 'Create a responsive UI using React and Redux.',
        completed: false,
        duration: 10,
        userId: '1',
      },
      {
        id: '2',
        title: 'Back-end development for user authentication',
        description: 'Implement auth using Node.js, Express and Passport.js.',
        completed: false,
        duration: 8,
        userId: '1',
      },
      {
        id: '3',
        title: 'Testing and Quality Assurance',
        description: 'Develop and execute complete test plans and test cases.',
        completed: false,
        duration: 5,
        userId: '2',
      },
    ]);
    await saveToFile(db);
    console.log('✅ Database seeded and saved to rxdb-data.json');
  }

  dbInstance = db;
  return db;
}

// ── Export both db getter and save helper ──────────────────────
module.exports = { getDatabase, saveToFile };