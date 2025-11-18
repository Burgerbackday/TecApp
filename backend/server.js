// server.js
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const {
  db,
  insertMessage,
  insertReplicatedMessage,
  getMessages,
  getMessagesFrom,
  upsertNodeHeartbeat,
  getAllNodes,
  updateNodeStatus,
} = require("./db");

const { replicateToNodes } = require("./replicate");
const { syncFromPrimary } = require("./sync");
const { startHeartbeat } = require("./monitor");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const ROLE = process.env.NODE_ROLE || "primary";

console.log(`\n Nodo iniciado como: ${ROLE.toUpperCase()} en puerto ${PORT}\n`);

//
// --------------- PRIMARY ---------------
//
if (ROLE === "primary") {
  // Endpoint: enviar mensaje (cliente → primary)
  app.post("/messages", (req, res) => {
    const { chatId, senderId, text } = req.body;

    insertMessage(chatId, senderId, text, (err, newId) => {
      if (err) return res.status(500).json({ error: err.message });

      const msg = {
        message_id: newId,
        chat_id: chatId,
        sender_id: senderId,
        text,
        created_at: new Date().toISOString(),
      };

      // Emitir por WebSocket
      io.emit("new_message", msg);

      // Replicar a réplicas (consistencia eventual)
      replicateToNodes(msg);

      res.json({ ok: true, message: msg });
    });
  });

  // Endpoint: historial de mensajes
  app.get("/messages", (req, res) => {
    const { chatId } = req.query;
    getMessages(chatId, (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    });
  });

  // Endpoint: heartbeats de réplicas
  app.post("/heartbeat", (req, res) => {
    const { nodeId, lastMessageId, url } = req.body || {};

    if (!nodeId) {
      return res.status(400).json({ error: "nodeId requerido" });
    }

    upsertNodeHeartbeat(nodeId, url, lastMessageId || 0, (err) => {
      if (err) {
        console.log("[HB] Error guardando heartbeat:", err.message);
        return res.status(500).json({ error: err.message });
      }
      console.log(
        `[HB] ${nodeId} → vivo. lastMessageId=${lastMessageId ?? 0}`
      );
      res.json({ ok: true });
    });
  });

  // Endpoint: sync (réplicas piden mensajes faltantes)
  app.get("/sync", (req, res) => {
    const from = parseInt(req.query.from || 0);
    getMessagesFrom(from, (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    });
  });

  // MONITOR de nodos: revisa quién está UP/DOWN periódicamente
  const HEARTBEAT_TIMEOUT_MS = 10_000; // si pasan más de 10s sin heartbeat → DOWN

  setInterval(() => {
    getAllNodes((err, nodes) => {
      if (err) {
        console.log("[Monitor] Error leyendo nodos:", err.message);
        return;
      }
      const now = Date.now();

      nodes.forEach((node) => {
        const diff = now - (node.last_heartbeat || 0);
        const shouldBeStatus = diff > HEARTBEAT_TIMEOUT_MS ? "DOWN" : "UP";

        if (shouldBeStatus !== node.status) {
          updateNodeStatus(node.node_id, shouldBeStatus, (err2) => {
            if (err2) {
              console.log(
                `[Monitor] Error actualizando estado de ${node.node_id}:`,
                err2.message
              );
              return;
            }
            console.log(
              `[Monitor] Nodo ${node.node_id} cambió de estado: ${node.status} → ${shouldBeStatus}`
            );
          });
        }
      });
    });
  }, 5000);
}

//
// --------------- RÉPLICAS ---------------
//
if (ROLE === "replica") {
  const PRIMARY_URL = process.env.PRIMARY_URL || "http://localhost:3000";
  const NODE_ID = process.env.NODE_ID || `replica-${PORT}`;

  // Recibir replicación desde primary
  app.post("/replicate", (req, res) => {
    insertReplicatedMessage(req.body, (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ ok: true });
    });
  });

  // Lectura local de mensajes (opcional)
  app.get("/messages", (req, res) => {
    const { chatId } = req.query;
    getMessages(chatId, (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    });
  });

  // Al levantar la réplica, pide sync inicial
  db.get("SELECT MAX(message_id) AS lastId FROM messages", (err, row) => {
    const last = row?.lastId || 0;
    console.log(`[Sync] Replica ${NODE_ID} iniciando desde mensaje ${last}`);
    syncFromPrimary(PRIMARY_URL, last);
  });

  // Heartbeat periódico hacia el primary
  startHeartbeat(PRIMARY_URL, NODE_ID, () => {
    return new Promise((resolve) => {
      db.get("SELECT MAX(message_id) AS lastId FROM messages", (err, row) => {
        resolve(row?.lastId || 0);
      });
    });
  });
}

server.listen(PORT, () => {
  console.log(` Servidor escuchando en http://localhost:${PORT}`);
});