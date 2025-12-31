import {Router} from "express";
import { saveTransaction } from "../controller/TransactionController.js";

export const route = Router();


route.post("/", saveTransaction);


