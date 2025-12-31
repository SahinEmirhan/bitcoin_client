import { mempool } from "../node/Mempool.js";
import { type Transaction , verifyTransaction} from "../node/Transaction.js";
import mongoose , {Document , Schema , Model} from 'mongoose';
import crypto from 'crypto';


export interface IBlock{
    height: number;
    previousBlockHash: string;
    transactions: Transaction[];
    nonce : number;
    hash : string;
    miner_key : string;
};

export interface BlockDocument extends IBlock , Document {};

const BlockSchema : Schema<BlockDocument> =new mongoose.Schema({
    height : {required : true , type : Number},
    previousBlockHash : {required : true , type : String},
    transactions : {required : true , type : [Object]},
    nonce : {required : true , type : Number},
    hash : {required : true , type : String , unique : true , index : true},
    miner_key : {required : true , type : String}
})


export const Block : Model<BlockDocument> = mongoose.model<BlockDocument>("Block" , BlockSchema);

export const BLOCK_DIFFICULTY = 6; // Number of leading zeros required in block hash

export async function createGenesisBlock() : Promise<void>{
    const lastBlock = await getLastBlock();
    if(!lastBlock){
        const genesisBlock = new Block({height : 0 , previousBlockHash : "0x0000000000000000" , transactions : [] as Transaction[] , nonce : 0 , hash : "0x0000000000000000" , miner_key : "genesis"} as IBlock);
        await Block.create(genesisBlock);
    }

}

export async function getLastBlock(){
    const block = await Block.findOne({}).sort({height : -1});
    return block;
}

export async function addBlock(block : IBlock) : Promise<void>{
    try{
        await isBlockValid(block)
    }catch(err){
        throw err;
    }

    await Block.create(block);
    mempool.clear();
}

export async function isBlockValid(block : IBlock) : Promise<void>{
    for(const tx of block.transactions){
        try{
            await verifyTransaction(tx);
        }catch(err : any){
            const msg = err.message || String(err);
            throw new Error(`INVALID_BLOCK_TX: ${msg}`);
        }
    }

    const blockHash = "0x" + crypto.createHash("sha256").update(JSON.stringify({height: block.height, previousBlockHash: block.previousBlockHash, transactions: block.transactions, nonce: block.nonce, miner_key: block.miner_key})).digest("hex");

    if(block.hash != blockHash){
        throw new Error("INVALID_BLOCK_HASH");
    }

    if(!blockHash.startsWith("0x" + "0".repeat(BLOCK_DIFFICULTY))){
        throw new Error("INVALID_BLOCK_DIFFICULTY");
    }

    
}