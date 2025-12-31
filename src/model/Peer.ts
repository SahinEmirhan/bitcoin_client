import mongoose,  {Document , Schema , Model} from 'mongoose'


export interface IPeer{
    publicKey : String;
    address : string
    status : Boolean //true is active , false is inactive
}

export interface PeerDocument extends IPeer , Document {};

const peerSchema : Schema<PeerDocument> = new mongoose.Schema({
    publicKey : {required : true , type : String},
    address : {required : true , type : String , unique : true , index : true},
    status : {required : true , type : Boolean}
})

const Peer : Model<PeerDocument> = mongoose.model("Peer" , peerSchema);


export async function registerPeer(peer : IPeer){
    await Peer.findOneAndUpdate(
    { address: peer.address },
    { $set: peer },
    { upsert: true }
    );
}


export async function getActivePeers(){
    const peers = await Peer.find({status : true});
    return peers;
}