import type {Request , Response} from "express";
import type { Transaction} from "../node/Transaction.js";
import { saveTransactionToMempool, verifyTransaction } from "../node/Transaction.js";


export const saveTransaction = async (req : Request , res : Response) : Promise<void> => {
    try{
        const transaction = req.body as Transaction;
        await verifyTransaction(transaction);
        await saveTransactionToMempool(transaction);
        res.status(200).json({message : "Transaction saved successfully."});
    }catch(err : any){
        res.status(400).json({error : err.message});
    }
}