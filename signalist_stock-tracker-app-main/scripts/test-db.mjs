import dns from 'node:dns';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config({ path: '.env.local' });
dotenv.config();

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('ERROR: MONGODB_URI must be set in .env or .env.local');
    process.exit(1);
  }

  try {
    const startedAt = Date.now();
    try {
      await mongoose.connect(uri, { bufferCommands: false, serverSelectionTimeoutMS: 10000 });
    } catch (err) {
      if (uri.startsWith('mongodb+srv://') && String(err?.message || '').includes('querySrv ECONNREFUSED')) {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        await mongoose.connect(uri, { bufferCommands: false, serverSelectionTimeoutMS: 10000 });
      } else {
        throw err;
      }
    }
    const elapsed = Date.now() - startedAt;

    const dbName = mongoose.connection?.name || '(unknown)';
    const host = mongoose.connection?.host || '(unknown)';

    console.log(`OK: Connected to MongoDB [db="${dbName}", host="${host}", time=${elapsed}ms]`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('ERROR: Database connection failed');
    console.error(err);
    try { await mongoose.connection.close(); } catch {}
    process.exit(1);
  }
}

main();
