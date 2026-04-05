// taskResolver.js
const { getDatabase, saveToFile } = require('./database');
const { v4: uuidv4 } = require('uuid');

const taskResolver = {
  Query: {
    task: async (_, { id }) => {
      const db = await getDatabase();
      const task = await db.tasks.findOne(id).exec();
      if (!task) return null;
      const user = await db.users.findOne(task.userId).exec();
      return { ...task.toJSON(), user: user ? user.toJSON() : null };
    },

    tasks: async () => {
      const db = await getDatabase();
      const tasks = await db.tasks.find().exec();
      return Promise.all(
        tasks.map(async (task) => {
          const user = await db.users.findOne(task.userId).exec();
          return { ...task.toJSON(), user: user ? user.toJSON() : null };
        })
      );
    },

    user: async (_, { id }) => {
      const db = await getDatabase();
      const user = await db.users.findOne(id).exec();
      if (!user) return null;
      const tasks = await db.tasks.find({ selector: { userId: id } }).exec();
      return { ...user.toJSON(), tasks: tasks.map(t => t.toJSON()) };
    },

    users: async () => {
      const db = await getDatabase();
      const users = await db.users.find().exec();
      return Promise.all(
        users.map(async (user) => {
          const tasks = await db.tasks
            .find({ selector: { userId: user.id } })
            .exec();
          return { ...user.toJSON(), tasks: tasks.map(t => t.toJSON()) };
        })
      );
    },
  },

  Mutation: {
    addUser: async (_, { username }) => {
      const db = await getDatabase();
      const user = { id: uuidv4(), username };
      await db.users.insert(user);
      await saveToFile(db);                   // 💾 persist
      return { ...user, tasks: [] };
    },

    addTask: async (_, { title, description, completed, duration, userId }) => {
      const db = await getDatabase();
      const user = await db.users.findOne(userId).exec();
      if (!user) throw new Error(`User with id ${userId} not found`);
      const task = { id: uuidv4(), title, description, completed, duration, userId };
      await db.tasks.insert(task);
      await saveToFile(db);                   // 💾 persist
      return { ...task, user: user.toJSON() };
    },

    completeTask: async (_, { id }) => {
      const db = await getDatabase();
      const task = await db.tasks.findOne(id).exec();
      if (!task) throw new Error(`Task with id ${id} not found`);
      await task.patch({ completed: true });
      await saveToFile(db);                   // 💾 persist
      const updated = await db.tasks.findOne(id).exec();
      const user = await db.users.findOne(updated.userId).exec();
      return { ...updated.toJSON(), user: user ? user.toJSON() : null };
    },

    changeDescription: async (_, { id, description }) => {
      const db = await getDatabase();
      const task = await db.tasks.findOne(id).exec();
      if (!task) throw new Error(`Task with id ${id} not found`);
      await task.patch({ description });
      await saveToFile(db);                   // 💾 persist
      const updated = await db.tasks.findOne(id).exec();
      const user = await db.users.findOne(updated.userId).exec();
      return { ...updated.toJSON(), user: user ? user.toJSON() : null };
    },

    deleteTask: async (_, { id }) => {
      const db = await getDatabase();
      const task = await db.tasks.findOne(id).exec();
      if (!task) throw new Error(`Task with id ${id} not found`);
      const snapshot = task.toJSON();
      const user = await db.users.findOne(snapshot.userId).exec();
      await task.remove();
      await saveToFile(db);                   // 💾 persist
      return { ...snapshot, user: user ? user.toJSON() : null };
    },
  },
};

module.exports = taskResolver;