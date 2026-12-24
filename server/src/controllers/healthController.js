import mongoose from 'mongoose';

export function getHealth(req, res) {
  const isConnected = mongoose.connection.readyState === mongoose.ConnectionStates.connected;
  res.json({ status: 'ok', database: isConnected ? 'connected' : 'disconnected' });
}
