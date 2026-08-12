//  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInVzZXJuYW1lIjoiYWRtaW4iLCJyb2xlIjoiQURNSU4iLCJiYXNlSWQiOm51bGwsImlhdCI6MTc4NjUxOTg4MCwiZXhwIjoxNzg2NTQ4NjgwfQ.hfNXK0dH_bqTGZykiL8O0mxM-pz_bUuQVvB3plLAbD0",

//Database connection pooling
import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const {Pool} = pg;

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
})

pool.on("connect", () => {
    console.log("PostgreSQL connected successfully");
})

pool.on("error" , (error) => {
    console.error("PostgreSQL error:", error);
})

export default pool;