import request from "supertest";
import app from "../src/index.js";

describe("Block Integration Test", () => {
  it("should validate a block", async () => {
    const res = await request(app)
      .post("/miner/validate-block")
      .send({
        height: 1,
        previousBlockHash: "0x0000000000000000",
        transactions: [
        {
        sender : "5a65a2dd9e06549a4a96952df27c505b6904316d66a1746bf185d6ffdaa2ff36",
        receiver: "123123123",
        amount: 5,
        gas_fee : 1,
        signature : "07c67a3a2cc49f05381e6ef0c3e053ee5bb90dc259082694fbed2bcc4986f055dc496b51644104b18e6a741ad7eb58330de55f940b515948725ed2889e7fd50f1"
        },
        {
        sender : "5a65a2dd9e06549a4a96952df27c505b6904316d66a1746bf185d6ffdaa2ff36",
        receiver: "123123123",
        amount: 50,
        gas_fee : 5,
        signature : "a3cfdf1584900d07fbdadd03f847ad5dd70e44f9389fb8db2063e94328063dbaca10ccde2c49daa5ab51e6b82f29e8480a69e465a1b1067a6b693b1d11a00600"
        }    
        ],
        nonce : 87003035382258,
        hash : "0x00000052c78eaa5f8c2cb1ab0aede96bdb336394cfe5184776234a731a643766",
        miner_key : "0x123456789"
      })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(200);
    expect(res.body.message).toBe("New Block Validated.");
  });


  it("should fail if block hash not match to actual hash", async () => {
    const res = await request(app)
      .post("/miner/validate-block")
      .send({
        height: 1,
        previousBlockHash: "0x0000000000000000",
        transactions: [
        {
        sender : "5a65a2dd9e06549a4a96952df27c505b6904316d66a1746bf185d6ffdaa2ff36",
        receiver: "123123123",
        amount: 5,
        gas_fee : 1,
        signature : "07c67a3a2cc49f05381e6ef0c3e053ee5bb90dc259082694fbed2bcc4986f055dc496b51644104b18e6a741ad7eb58330de55f940b515948725ed2889e7fd50f1"
        },
        {
        sender : "5a65a2dd9e06549a4a96952df27c505b6904316d66a1746bf185d6ffdaa2ff36",
        receiver: "123123123",
        amount: 50,
        gas_fee : 5,
        signature : "a3cfdf1584900d07fbdadd03f847ad5dd70e44f9389fb8db2063e94328063dbaca10ccde2c49daa5ab51e6b82f29e8480a69e465a1b1067a6b693b1d11a00600"
        }    
        ],
        nonce : 87003035382258,
        hash : "0x0000001", // invalid hash
        miner_key : "0x123456789"
      })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("INVALID_BLOCK_HASH");
  });


  it("should fail if any transaction hash is invalid", async () => {
    const res = await request(app)
      .post("/miner/validate-block")
      .send({
        height: 1,
        previousBlockHash: "0x0000000000000000",
        transactions: [
        {
        sender : "5a65a2dd9e06549a4a96952df27c505b6904316d66a1746bf185d6ffdaa2ff36",
        receiver: "123123123",
        amount: 5,
        gas_fee : 1,
        signature : "07c67a3a2cc49f05381e6ef0c3e053ee5bb90dc259082694fbed2bcc4986f055dc496b51644104b18e6a741ad7eb58330de55f940b515948725ed2889e7fd50f1"
        },
        {
        sender : "5a65a2dd9e06549a4a96952df27c505b6904316d66a1746bf185d6ffdaa2ff36",
        receiver: "123123123",
        amount: 50,
        gas_fee : 5,
        signature : "0x000001" //this signature is invalid
        }    
        ],
        nonce : 87003035382258,
        hash : "0x00000052c78eaa5f8c2cb1ab0aede96bdb336394cfe5184776234a731a643766",
        miner_key : "0x123456789"
      })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("INVALID_BLOCK_TX: INVALID_SIGNATURE");
  });


  it("should fail if any transaction has insufficient balance.", async () => {
    const res = await request(app)
      .post("/miner/validate-block")
      .send({
        height: 1,
        previousBlockHash: "0x0000000000000000",
        transactions: [
        {
        sender : "5a65a2dd9e06549a4a96952df27c505b6904316d66a1746bf185d6ffdaa2ff36",
        receiver: "123123123",
        amount: 5,
        gas_fee : 1,
        signature : "07c67a3a2cc49f05381e6ef0c3e053ee5bb90dc259082694fbed2bcc4986f055dc496b51644104b18e6a741ad7eb58330de55f940b515948725ed2889e7fd50f1"
        },
        {
        sender : "5a65a2dd9e06549a4a96952df27c505b6904316d66a1746bf185d6ffdaa2ff36",
        receiver: "123123123",
        amount: 5000, // insufficient balance
        gas_fee : 5,
        signature : "1b1109006e137305a7ec01313a5b68bf44772476d099efbc36507754f0ee88ae664f7210b78b10bb6541b56f853ee990327944314b5e18947ec719303a953122"
        }    
        ],
        nonce : 87003035382258,
        hash : "0x00000052c78eaa5f8c2cb1ab0aede96bdb336394cfe5184776234a731a643766",
        miner_key : "0x123456789"
      })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("INVALID_BLOCK_TX: INSUFFICIENT_BALANCE");
  });


  it("should fail if any transaction has invalid parameter.", async () => {
    const res = await request(app)
      .post("/miner/validate-block")
      .send({
        height: 1,
        previousBlockHash: "0x0000000000000000",
        transactions: [
        {
        sender : "5a65a2dd9e06549a4a96952df27c505b6904316d66a1746bf185d6ffdaa2ff36",
        receiver: "123123123",
        amount: -1, // invalid parameter
        gas_fee : 5, 
        signature : "04b9ddf4ee527fa1efbcdb3e0b34404fd03d4ba8ba8bf7110e6985cf4f7386eb1bd7e1c5524838857111702e39124fe9b4d7fdafa4c2942630c785022d0c375b"
        },
        {
        sender : "5a65a2dd9e06549a4a96952df27c505b6904316d66a1746bf185d6ffdaa2ff36",
        receiver: "123123123",
        amount: 0, // invalid parameter
        gas_fee : -5, // invalid parameter
        signature : "aa3ed2e8f39948f92becb1244ce925afa82a91fde3d737c67b375e784f05c3e130545d3bed441e78eda0d057d5f9592a7e326302f9164c23cf53b24c0c60e303"
        }    
        ],
        nonce : 87003035382258,
        hash : "0x00000052c78eaa5f8c2cb1ab0aede96bdb336394cfe5184776234a731a643766",
        miner_key : "0x123456789"
      })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("INVALID_BLOCK_TX: INVALID_PARAMETER");
  });


  it("should fail if hash difficulty mismatch in block.", async () => {
    const res = await request(app)
      .post("/miner/validate-block")
      .send({
        height: 1,
        previousBlockHash: "0x0000000000000000",
        transactions: [],
        nonce : 43488731655680,
        hash : "0x0003cca566ad0a3e4c3e4f731be47f66796120f2733776e044c89c5deebfab53",
        miner_key : "987"
      })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("INVALID_BLOCK_DIFFICULTY");
  });

});
