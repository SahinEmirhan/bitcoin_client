import type { Transaction } from "./Transaction.js";
class Mempool{

    private transactions : Map<String, Transaction>;

    constructor(){
        this.transactions = new Map<String, Transaction>();
    }

    add(tx: Transaction): void {
        const txId = tx.signature;

        if (!txId) return;

        this.transactions.set(txId, tx);
    }

    remove(txId: string): void {
        this.transactions.delete(txId);
    }

    getAll(): Transaction[] {
        return Array.from(this.transactions.values());
    }

    clear(): void {
        this.transactions.clear();
    }

    has(txId: string): boolean {
        return this.transactions.has(txId);
    }

    size(): number {
        return this.transactions.size;
    }
}

export const mempool = new Mempool();