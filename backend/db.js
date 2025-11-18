// db.js
const sqlite3 = require("sqlite3").verbose();

const role = process.env.NODE_ROLE || "primary";
const dbName = role === "primary" ? "chat_primary.db" : "chat_replica.db";

console.log(`[DB] Inicializando base de datos: ${dbName}`);

const db = new sqlite3.Database(dbName);

db.serialize(() => {
  // Tabla de mensajes
  db.run(`
      CREATE TABLE IF NOT EXISTS messages (
        message_id INTEGER PRIMARY KEY AUTOINCREMENT,
        chat_id TEXT NOT NULL,
        sender_id TEXT NOT NULL,
        text TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
  `);

  // Tabla de nodos (solo la usa en serio el primary, pero la creamos siempre)
  db.run(`
      CREATE TABLE IF NOT EXISTS nodes (
        node_id TEXT PRIMARY KEY,
        url TEXT,
        last_heartbeat INTEGER,
        last_message_id INTEGER,
        status TEXT
      )
  `);
});

module.exports = {
  db,

  // ----- MENSAJES -----
  insertMessage(chat_id, sender_id, text, callback) {
    db.run(
      `INSERT INTO messages (chat_id, sender_id, text) VALUES (?, ?, ?)`,
      [chat_id, sender_id, text],
      function (err) {
        callback(err, this?.lastID);
      }
    );
  },

  insertReplicatedMessage(msg, callback) {
    db.run(
      `INSERT OR IGNORE INTO messages (message_id, chat_id, sender_id, text, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [
        msg.message_id,
        msg.chat_id,
        msg.sender_id,
        msg.text,
        msg.created_at,
      ],
      callback
    );
  },

  getMessages(chatId, callback) {
    db.all(
      `SELECT * FROM messages WHERE chat_id = ? ORDER BY message_id`,
      [chatId],
      callback
    );
  },

  getMessagesFrom(lastId, callback) {
    db.all(
      `SELECT * FROM messages WHERE message_id > ? ORDER BY message_id`,
      [lastId],
      callback
    );
  },

  // ----- NODOS / HEARTBEATS -----
  upsertNodeHeartbeat(nodeId, url, lastMessageId, callback) {
    const now = Date.now();
    db.run(
      `
      INSERT INTO nodes (node_id, url, last_heartbeat, last_message_id, status)
      VALUES (?, ?, ?, ?, 'UP')
      ON CONFLICT(node_id) DO UPDATE SET
        url = COALESCE(excluded.url, nodes.url),
        last_heartbeat = excluded.last_heartbeat,
        last_message_id = excluded.last_message_id
      `,
      [nodeId, url || null, now, lastMessageId],
      callback
    );
  },

  getAllNodes(callback) {
    db.all(`SELECT * FROM nodes`, [], callback);
  },

  updateNodeStatus(nodeId, status, callback) {
    db.run(
      `UPDATE nodes SET status = ? WHERE node_id = ?`,
      [status, nodeId],
      callback
    );
  }
};