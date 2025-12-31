// ...existing code...
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { connectDB } from "../src/config/Database.js";
import { createGenesisBlock } from "../src/model/Block.js";
import { State } from "../src/model/State.js";
let mongod: MongoMemoryServer | undefined;

export async function startMongo() {
  mongod = await MongoMemoryServer.create();
  process.env.MONGO_URL = mongod.getUri();

  // veritabanına bağlan ve genesis bloğu oluştur
  await connectDB();
  await createGenesisBlock();

  return mongod;
}

export async function stopMongo() {
  if (mongod) {
    await mongoose.disconnect().catch(() => {});
    await mongod.stop();
    mongod = undefined;
  }
}

// her testten önce temiz DB
beforeEach(async () => {
  const db = mongoose.connection.db;
  if (db) await db.dropDatabase();
  
  await State.create({
    address: "5a65a2dd9e06549a4a96952df27c505b6904316d66a1746bf185d6ffdaa2ff36",
    balance: 1000
  });
});

beforeAll(async () => {
  await startMongo();
});

afterAll(async () => {
  await stopMongo();
});
// ...existing code...