import express from "express";
import { createServer as createViteServer } from "vite";
import crypto from "crypto";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// --- Blockchain Implementation ---
interface Block {
  index: number;
  timestamp: string;
  data: any;
  previousHash: string;
  hash: string;
}

class Blockchain {
  chain: Block[];

  constructor() {
    this.chain = [this.createGenesisBlock()];
  }

  createGenesisBlock(): Block {
    const data = { message: "Genesis Block - Sentinel AI Firewall Initialized" };
    const timestamp = new Date().toISOString();
    return {
      index: 0,
      timestamp,
      data,
      previousHash: "0",
      hash: this.calculateHash(0, "0", timestamp, data),
    };
  }

  calculateHash(index: number, previousHash: string, timestamp: string, data: any): string {
    return crypto
      .createHash("sha256")
      .update(index + previousHash + timestamp + JSON.stringify(data))
      .digest("hex");
  }

  getLatestBlock(): Block {
    return this.chain[this.chain.length - 1];
  }

  addBlock(data: any) {
    const previousBlock = this.getLatestBlock();
    const index = previousBlock.index + 1;
    const timestamp = new Date().toISOString();
    const previousHash = previousBlock.hash;
    const hash = this.calculateHash(index, previousHash, timestamp, data);
    const newBlock: Block = { index, timestamp, data, previousHash, hash };
    this.chain.push(newBlock);
    return newBlock;
  }

  isValid(): boolean {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      if (currentBlock.hash !== this.calculateHash(currentBlock.index, currentBlock.previousHash, currentBlock.timestamp, currentBlock.data)) {
        return false;
      }
      if (currentBlock.previousHash !== previousBlock.hash) {
        return false;
      }
    }
    return true;
  }
}

const securityAuditLog = new Blockchain();

// --- Simulated Traffic & Zero Trust Engine ---
interface TrafficEvent {
  id: string;
  sourceIp: string;
  url: string;
  user: string;
  role: string;
  device: string;
  timestamp: string;
  riskScore: number;
  status: "allowed" | "denied";
  reason?: string;
}

let trafficHistory: TrafficEvent[] = [];

const ROLES = ["admin", "developer", "guest", "external"];
const DEVICES = ["workstation-01", "macbook-pro", "iphone-15", "unknown-linux", "iot-camera"];
const IPS = ["192.168.1.50", "10.0.0.15", "172.16.0.22", "45.33.22.11", "8.8.8.8"];
const URLS = ["/api/v1/data", "/admin/settings", "/login", "/public/assets", "/api/v1/internal/secrets"];

function generateSimulatedTraffic(): TrafficEvent {
  const sourceIp = IPS[Math.floor(Math.random() * IPS.length)];
  const url = URLS[Math.floor(Math.random() * URLS.length)];
  const user = ["alice", "bob", "charlie", "intruder", "malicious_bot"][Math.floor(Math.random() * 5)];
  const role = ROLES[Math.floor(Math.random() * ROLES.length)];
  const device = DEVICES[Math.floor(Math.random() * DEVICES.length)];
  
  // Basic Zero Trust Logic
  let riskScore = Math.floor(Math.random() * 40); // Base risk
  let status: "allowed" | "denied" = "allowed";
  let reason = "Policy: Standard Access";

  if (user === "intruder" || user === "malicious_bot") {
    riskScore += 50;
  }
  if (url.includes("admin") && role !== "admin") {
    status = "denied";
    reason = "Zero Trust: Unauthorized Role for Admin Path";
    riskScore += 30;
  }
  if (device.includes("unknown") || device.includes("iot")) {
    riskScore += 20;
  }
  if (riskScore > 70) {
    status = "denied";
    reason = "AI Anomaly: High Risk Score Detected";
  }

  const event: TrafficEvent = {
    id: crypto.randomUUID(),
    sourceIp,
    url,
    user,
    role,
    device,
    timestamp: new Date().toISOString(),
    riskScore,
    status,
    reason
  };

  trafficHistory.unshift(event);
  if (trafficHistory.length > 100) trafficHistory.pop();

  // Log critical security events to blockchain
  if (status === "denied" || riskScore > 60) {
    securityAuditLog.addBlock({
      type: "SECURITY_ALERT",
      eventId: event.id,
      severity: riskScore > 80 ? "CRITICAL" : "HIGH",
      action: status,
      details: reason
    });
  }

  return event;
}

// Periodically generate traffic
setInterval(generateSimulatedTraffic, 3000);

// --- API Routes ---
app.get("/api/traffic", (req, res) => {
  res.json(trafficHistory);
});

app.get("/api/blockchain", (req, res) => {
  res.json({
    chain: securityAuditLog.chain,
    isValid: securityAuditLog.isValid()
  });
});

app.get("/api/stats", (req, res) => {
  const total = trafficHistory.length;
  const denied = trafficHistory.filter(t => t.status === "denied").length;
  const highRisk = trafficHistory.filter(t => t.riskScore > 60).length;
  res.json({ total, denied, highRisk });
});

// --- Vite Integration ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Sentinel AI Firewall Server running on http://localhost:${PORT}`);
  });
}

startServer();
