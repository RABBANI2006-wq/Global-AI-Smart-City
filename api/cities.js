import mongoose from 'mongoose';
import { snapshot, incidents } from '../lib/sim.js';
const Incident = mongoose.models.Incident || mongoose.model('Incident',
  new mongoose.Schema({ _id: String, city: String, severity: String, message: String, at: Date }));
let connection;
// Optional: logs incidents when MONGODB_URI is set
async function save(list) {
  if (!process.env.MONGODB_URI) return 'not configured';
  try {
    connection ||= mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 3000 });
    await connection;
    if (list.length) await Incident.bulkWrite(list.map(({ id, ...d }) =>
      ({ updateOne: { filter: { _id: id }, update: { $setOnInsert: d }, upsert: true } })));
    return 'connected';
  } catch (e) { console.error(e.message); connection = null; return 'unavailable'; }
}
export default async function handler(req, res) {
  const list = incidents();
  const db = await save(list);
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ cities: snapshot(), incidents: list, db });
}
