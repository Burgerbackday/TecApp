// monitor.js
const axios = require("axios");

function startHeartbeat(primaryUrl, nodeId, getLastMessageId) {
  setInterval(async () => {
    try {
      const lastMsgId = await getLastMessageId();
      await axios.post(`${primaryUrl}/heartbeat`, {
        nodeId,
        lastMessageId: lastMsgId,
      });

      console.log(`[Heartbeat] Enviado desde ${nodeId}`);
    } catch (err) {
      console.log(`[Heartbeat] Falló: ${err.message}`);
    }
  }, 5000);
}

module.exports = { startHeartbeat };

//no entiendo nada de esto