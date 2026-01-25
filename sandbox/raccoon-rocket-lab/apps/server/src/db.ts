import { Database } from "bun:sqlite";

const DB_PATH = process.env.TEST_DB_PATH || "rockets.sqlite";

const db = new Database(DB_PATH);

// Initialize schema
db.run(`
  CREATE TABLE IF NOT EXISTS rockets (
    id TEXT PRIMARY KEY,
    name TEXT,
    finSize REAL NOT NULL,
    finCount INTEGER NOT NULL,
    fuelAmount REAL NOT NULL,
    noseCone TEXT NOT NULL,
    bodyDiameter REAL NOT NULL,
    parachuteSize REAL NOT NULL,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  )
`);

db.run(`
  CREATE TABLE IF NOT EXISTS flights (
    id TEXT PRIMARY KEY,
    rocketId TEXT NOT NULL,
    launchDate TEXT NOT NULL,
    maxAltitude REAL NOT NULL,
    maxVelocity REAL NOT NULL,
    flightDuration REAL NOT NULL,
    phases TEXT NOT NULL,
    success INTEGER NOT NULL,
    notes TEXT,
    score REAL,
    FOREIGN KEY(rocketId) REFERENCES rockets(id)
  )
`);

// Create index for leaderboard queries
db.run(`CREATE INDEX IF NOT EXISTS idx_flights_score ON flights(score DESC)`);

export { db };
