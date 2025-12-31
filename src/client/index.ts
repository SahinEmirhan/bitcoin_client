import { schnorr } from "@noble/secp256k1";
import type {Request , Response} from "express";
import type { Transaction } from "../node/Transaction.js";


export function generateKeyPair(req : Request , res : Response){
    const {secretKey , publicKey} = schnorr.keygen();
    const hexSecretKey = Buffer.from(secretKey).toString("hex");
    const hexPublicKey = Buffer.from(publicKey).toString("hex");
    res.send({privateKey : hexSecretKey,  publicKey : hexPublicKey})
}

export async function signTransaction(req : Request, res : Response){
    const body = req.body as {message : Transaction , privateKey : string};
    const privateKey = Buffer.from(body.privateKey , "hex");
    const messageBytes = Buffer.from(JSON.stringify(body.message) , "utf-8");
    const signature = await schnorr.signAsync(messageBytes , privateKey);

    body.message.signature = Buffer.from(signature).toString("hex");

    res.send(body.message);
}
