import express from "express";
import { connectDB } from "./config/Database.js";
import {route as transactionRoute} from "./route/TransactionRoute.js";
import dotenv from "dotenv";
import { generateKeyPair, signTransaction } from "./client/index.js";
import { createGenesisBlock } from "./model/Block.js";
import {route as minerRoute} from "./route/MinerRoute.js"
import mongoose from "mongoose";

dotenv.config();

const app = express();


app.use(express.json());

app.use("/transaction", transactionRoute);
app.use("/miner" , minerRoute)

app.get("/generate-keypair", generateKeyPair);
app.post("/sign-transaction", signTransaction);

if (process.env.NODE_ENV !== "test") {
    
  const port = Math.floor((Math.random() * 9000  + 999));
  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
    connectDB().then(() => createGenesisBlock());
    process.on("SIGINT", async () => {
        await mongoose.connection.close();
    process.exit(0);
    });
  });
}




export default app;