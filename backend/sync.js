// sync.js
const axios = require("axios");
const { insertReplicatedMessage } = require("./db");

async function syncFromPrimary(primaryUrl, lastMsgId) {
  try {
    const res = await axios.get(`${primaryUrl}/sync?from=${lastMsgId}`);
    const missingMessages = res.data;

    console.log(`[Sync] Recibidos ${missingMessages.length} mensajes faltantes`);

    for (const msg of missingMessages) {
      await new Promise((resolve) =>
        insertReplicatedMessage(msg, resolve)
      );
    }

    console.log("[Sync] Replica actualizada");
  } catch (err) {
    console.log("[Sync] Error durante sincronización:", err.message);
  }
}

module.exports = { syncFromPrimary };