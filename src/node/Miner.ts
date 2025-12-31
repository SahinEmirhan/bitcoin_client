import { mempool } from "./Mempool.js";
import { getLastBlock, addBlock , type IBlock } from "../model/Block.js";
import type { IPeer} from "../model/Peer.js";
import type { Transaction } from "./Transaction.js";
import { registerPeer , getActivePeers} from "../model/Peer.js";
import {Worker} from "node:worker_threads"

let minerWorker : Worker | null = null;
const workerPath = new URL("../worker/MinerWorker.ts", import.meta.url);
export class Miner implements IPeer{
    status : boolean;
    publicKey : string;
    address : string;
    
    constructor(publicKey : string , address : string){
        this.status = false;
        this.publicKey = publicKey;
        this.address = address;
        
    };

    public async startMining() : Promise<void> {
        if(minerWorker) return;

        this.status = true;
        await registerPeer(this);
        
        const transactions : Transaction[] = mempool.getAll();
        const previousBlock = await getLastBlock();

        if(!previousBlock){
            await this.stopMining();
            return;
        }
        const newBlockHeight : Number = previousBlock.height + 1;
        const newBlock = {height : newBlockHeight , previousBlockHash : previousBlock.hash, transactions : transactions, nonce : 0, miner_key : this.publicKey} as IBlock;
        console.log("Working on Block: " + newBlockHeight ," im : " + this.publicKey);
        minerWorker = new Worker(workerPath , {workerData : newBlock})
 
        
        minerWorker.on("message" , async (msg) => {
            if(msg.type == "found"){
                await addBlock(msg.block);
                const activePeers = await getActivePeers();
                for(let peer of activePeers){
                    console.log("Sending For Validate => " , peer.address);
                    await fetch(`http://${peer.address}/miner/validate-block`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(msg.block)
                    }).catch(() => {
                        console.log(`Peer unreachable: ${peer.address}`);
                    });
                }
                return;
            }

        });
        minerWorker.on('exit', () => minerWorker = null);

    };
    public async stopMining() : Promise<void> {
        minerWorker?.postMessage({ cmd: 'stop' });
        minerWorker = null;
        this.status = false;
        await registerPeer(this);
        return;
    };

}

