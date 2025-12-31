import mongoose , {Schema , Document , Model} from "mongoose";

interface IState extends Document{
    address : string;
    balance : number;
}

const StateSchema : Schema<IState> =new Schema<IState>(
    {
        address : {type : String , required : true , unique : true , index : true},
        balance : {type : Number , required : true}
    }
);

export const State : Model<IState> = mongoose.model<IState>("State" , StateSchema);


export async function getBalanceByAddress(address : string) : Promise<number>{
    const state = await State.findOne({address : address});
    if(!state){
        return 0;
    }
    return state.balance;
}

export async function addAddressToState(address : string) : Promise<void>{
    await State.create({address : address , balance : 0} as IState);
}

export async function updateState(from : string, to : string , balance : number , gas_fee : number) : Promise<void>{
    // Implementation to update state
    let fromState = await State.findOne({address : from});
    let toState = await State.findOne({address : to});

    if(!toState){
        await addAddressToState(to);
        toState = await State.findOne({address : to});
    }

    if(fromState && toState){
        fromState.balance -= balance + gas_fee;
        fromState.save();
        toState.balance += balance;
        toState.save();
    }
    
}