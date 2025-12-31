import {Router} from 'express'
import { mineBlock, stopMining, validateBlock } from '../controller/MinerController.js';

export const route = Router();


route.post("/start-mine" , mineBlock);
route.post("/stop-mine" , stopMining);
route.post("/validate-block" , validateBlock)