import { schnorr } from "@noble/secp256k1";
import { getBalanceByAddress } from "../model/State.js";
import { mempool } from "./Mempool.js";
    export interface Transaction{
    sender : string;
    receiver : string;
    amount : number;
    gas_fee : number;
    signature : string;
}


async function verifySignature(transaction : Transaction) {
        const publicKeyBuffer = Buffer.from(transaction.sender , "hex");
        const signatureBuffer = Buffer.from(transaction.signature , "hex");
        const messageBytes = Buffer.from(JSON.stringify({sender : transaction.sender, receiver : transaction.receiver, amount : transaction.amount, gas_fee : transaction.gas_fee}) , "utf-8"); 
        const isValid = await schnorr.verifyAsync(signatureBuffer , messageBytes , publicKeyBuffer);
        if(!isValid){
            throw new Error("INVALID_SIGNATURE");
        }
}

export async function verifyTransaction(transaction : Transaction) : Promise<void> {

    try{
        await verifySignature(transaction);
    }catch(err : any){
        throw new Error("INVALID_SIGNATURE");
    }

    if(transaction.amount <= 0 || transaction.gas_fee <= 0 || 
        !transaction.sender || !transaction.receiver || 
        !transaction.signature
    ){
        throw new Error("INVALID_PARAMETER");
    }

    const sender_balance : number = await getBalanceByAddress(transaction.sender);

    if(transaction.gas_fee + transaction.amount > sender_balance){
        throw new Error("INSUFFICIENT_BALANCE");
    }
    
}

export function saveTransactionToMempool(transaction : Transaction) : void{
    if (mempool.size() >= 10) {
    throw new Error("MEMPOOL_FULL");
    }
    if (mempool.has(transaction.signature)) {
    throw new Error("DUPLICATE_TRANSACTION");
    }
    mempool.add(transaction);
}