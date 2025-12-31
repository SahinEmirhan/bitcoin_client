import {type Request , type Response} from "express";
import { Miner } from "../node/Miner.js";
import type { IBlock } from "../model/Block.js";
import { isBlockValid } from "../model/Block.js";
import { mempool } from "../node/Mempool.js";
let miner : Miner;

export async function mineBlock(req : Request, res : Response ){
    const body = req.body as {
        miner_key : string
    };

    if(!body.miner_key) return;

    if(!miner)
        miner = new Miner(body.miner_key , req.host);

    miner.startMining();

    res.status(200).send("Mining Started.");
}


export async function stopMining(req : Request , res : Response){
    if(!miner){
        res.status(400).send("");
        return;
    }

    miner.stopMining();
    res.status(200).send("Mining stopped.")
}

export async function validateBlock(req : Request , res : Response){
    try{
        const block = req.body as IBlock;
        console.log("Validating block : " + block.height);
        await isBlockValid(block);
        block.transactions.map(tx => {
            if(mempool.has(tx.signature)){
                mempool.remove(tx.signature);
            }
        })
        if(miner){
            miner.stopMining();
            miner.startMining();
        }
        res.status(200).json({message : "New Block Validated."})
    }catch(err : any){
        res.status(400).json({error : err.message});
    }

}