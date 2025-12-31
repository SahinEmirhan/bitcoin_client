import { parentPort , workerData } from "node:worker_threads";
import crypto from 'crypto';
import { BLOCK_DIFFICULTY } from "../model/Block.js";
let stopRequested = false;
let newBlock = workerData;
parentPort?.on('message' , async (msg) => {
    if(msg?.cmd == "stop") {
        stopRequested = true;
    }
});


async function mineLoop(){
    console.log("MinerWorker is working");
    while(!stopRequested){
        try{
            newBlock.nonce = crypto.randomInt(0, 2 ** 47);
        }catch(err){
            console.log("catched err nonce is : " + newBlock.nonce + " err : " + err );
        }

        const blockHash = "0x" + crypto.createHash("sha256").update(JSON.stringify(newBlock)).digest("hex");
        
        if(blockHash.startsWith("0x" + "0".repeat(BLOCK_DIFFICULTY))){
            newBlock.hash = blockHash;
            console.log("I Found Valid Hash For Height: " + newBlock.height);
            parentPort?.postMessage({type : "found" , block : newBlock})
            break;
        }
        await new Promise(r => setImmediate(r));
    }
    console.log("MinerWorker is stopped.");
}

mineLoop().catch(err => parentPort?.postMessage({ type: 'error', error: err.message }));