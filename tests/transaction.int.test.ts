import request from "supertest";
import app from "../src/index.js";

describe("Transaction Integration Test", () => {
  it("should create a transaction", async () => {
    const res = await request(app)
      .post("/transaction")
      .send({
        "sender": "5a65a2dd9e06549a4a96952df27c505b6904316d66a1746bf185d6ffdaa2ff36",
        "receiver": "123123123",
        "amount": 5,
        "gas_fee" : 1,
        "signature" : "07c67a3a2cc49f05381e6ef0c3e053ee5bb90dc259082694fbed2bcc4986f055dc496b51644104b18e6a741ad7eb58330de55f940b515948725ed2889e7fd50f1"
      })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Transaction saved successfully.");
  });

  it("should fail if balance insufficient." , async () => {
    const res = await request(app)
      .post("/transaction")
      .send({
        "sender": "5a65a2dd9e06549a4a96952df27c505b6904316d66a1746bf185d6ffdaa2ff36",
        "receiver": "123123123",
        "amount": 1000,
        "gas_fee" : 1,
        "signature" : "90557a62918b37e9f73c71dbf27e86f49eba993d87c57f5a2f884c3c599dda40a7ae760aef7f6d5c8e841bac19867f54263236779aa0191063e8fba70955a7a4"
      })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("INSUFFICIENT_BALANCE");
  });

  it("should fail if amount is less than or equal to zero" , async () => {
    const res = await request(app)
      .post("/transaction")
      .send({
        "sender": "5a65a2dd9e06549a4a96952df27c505b6904316d66a1746bf185d6ffdaa2ff36",
        "receiver": "123123123",
        "amount": 0,
        "gas_fee" : 1,
        "signature" : "666f613a4193aa5d4fca29c8b65a8b040bdfc09dad8745632983d5a71de24e901c3c51f2e136192a553cd4db95f1f6cc5eb465c1444481a2c384c18a4ee83f11"
      })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("INVALID_PARAMETER");
  });


  it("should fail if gas_fee is less than or equal to zero" , async () => {
    const res = await request(app)
      .post("/transaction")
      .send({
        "sender": "5a65a2dd9e06549a4a96952df27c505b6904316d66a1746bf185d6ffdaa2ff36",
        "receiver": "123123123",
        "amount": 10,
        "gas_fee" : 0,
        "signature" : "6ac83d55f9e08572d224d5df361dc1e5746b693189a20c61f19731d0300a30ece119d90ada16b5b1d097f1b437a52106e80f7efca6d634fcdf66321af82f529d"
      })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("INVALID_PARAMETER");
  });

  it("should fail if signature is invalid." , async () => {
    const res = await request(app)
      .post("/transaction")
      .send({
        "sender": "5a65a2dd9e06549a4a96952df27c505b6904316d66a1746bf185d6ffdaa2ff36",
        "receiver": "123123123",
        "amount": 1000,
        "gas_fee" : 1,
        "signature" : "07c67a3a2cc49f05381e6ef0c3e053ee5bb90dc259082694fbed2bcc4986f055dc496b51644104b18e6a741ad7eb58330de55f940b515948725ed2889e7fd50f1"
      })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("INVALID_SIGNATURE");
  });


  it("should fail if get duplicated transaction" , async () => {
    let res;
    for(let i = 0 ; i < 2; i++ ){
      res = await request(app)
      .post("/transaction")
      .send({
        "sender": "5a65a2dd9e06549a4a96952df27c505b6904316d66a1746bf185d6ffdaa2ff36",
        "receiver": "123123123",
        "amount": 5,
        "gas_fee" : 1,
        "signature" : "07c67a3a2cc49f05381e6ef0c3e053ee5bb90dc259082694fbed2bcc4986f055dc496b51644104b18e6a741ad7eb58330de55f940b515948725ed2889e7fd50f1"
      })
      .set("Content-Type", "application/json");
    }

      
    
    expect(res?.status).toBe(400);
    expect(res?.body.error).toBe("DUPLICATE_TRANSACTION");
  });

  it("should fail if exceed to mempool size" , async () => {
    let res;
    let amount = 1;
    let privateKey = "acc68615973d5da26e0a9f00a58da42c5ce2e67159aa95a49601c31d3f9ae071"
    for (let i = 0; i < 10; i++) {
      let tx  = {message : {sender : "5a65a2dd9e06549a4a96952df27c505b6904316d66a1746bf185d6ffdaa2ff36" , receiver : "123123123" , amount : amount , gas_fee : 1 } , privateKey : privateKey};
      const signedTransactionRes = await request(app).post("/sign-transaction").send(tx).set("Content-Type", "application/json");
      res = await request(app)
      .post("/transaction")
      .send(signedTransactionRes.body)
      .set("Content-Type", "application/json");
      
      amount++;
    }
    
    expect(res?.status).toBe(400);
    expect(res?.body.error).toBe("MEMPOOL_FULL");
  });



  

});