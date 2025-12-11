// --------------------
// ENV KEYS
// --------------------
import dotenv from "dotenv";

dotenv.config();

export const PUBLIC_KEY = process.env.KRAKEN_PUBLIC!;
export const PRIVATE_KEY = process.env.KRAKEN_PRIVATE!;
export const API_BASE = "https://demo-futures.kraken.com";