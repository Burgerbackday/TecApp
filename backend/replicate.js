// replicate.js
const axios = require("axios");
const nodes = require("./nodes.json");

async function replicateToNodes(message) {
  for (const node of nodes) {
    try {
      await axios.post(`${node.url}/replicate`, message, { timeout: 2000 });
      console.log(`[Replicación] OK → ${node.id}`);
    } catch (err) {
      console.log(`[Replicación] Falló → ${node.id}: ${err.message}`);
      // Aquí podrías guardar en una cola si quieres algo más avanzado
    }
  }
}

module.exports = { replicateToNodes };