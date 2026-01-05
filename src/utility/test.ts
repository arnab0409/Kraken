import axios from "axios";
import { createHash, createHmac } from "crypto";

import type {
  APISyncOptions,
  APISyncResult,
  StandardizedTrade,
  StandardizedPosition,
} from "./types";

import { ValidationError, AuthenticationError, NetworkError } from "./errors";
import type {
  KrakenCredentials,
  KrakenTradesHistoryResponse,
  KrakenOpenPositionsResponse,
  KrakenTrade,
  KrakenPosition,
  KrakenAPIResponse,
  Trade,
} from "./kraken.types";
/**
 * Handle Kraken API sync - fetches trades and positions
 */
export async function handleKrakenAPISync(
  credentials: KrakenCredentials,
  options: APISyncOptions = {}
): Promise<APISyncResult> {
  if (!credentials.apiPublicKey || !credentials.apiPrivateKey) {
    throw new ValidationError("Kraken credentials are required", "kraken");
  }
  console.log(credentials,"Migra")
  const client = new KrakenClient(credentials);
  const errors: APISyncResult["errors"] = [];

  let trades: StandardizedTrade[] = [];
  try {
    const rawTrades = await client.getTrades(options.fromDate, options.toDate);
    console.log(rawTrades,"Raw");
    trades = rawTrades.map(transformKrakenTrade);
    console.log(trades,"Transform")
  } catch (error) {
    if (error instanceof Error) {
       // Allow known errors to propagate
       if (error instanceof AuthenticationError || error instanceof ValidationError || error instanceof NetworkError) {
           throw error;
       }
       throw new Error(`Failed to fetch trades: ${error.message}`);
    }
    throw new Error(String(error));
  }
  
  let positions: StandardizedPosition[] | undefined;
  if (options.includeOpenPositions) {
    try {
      const rawPositions = await client.getPositions();
      positions = rawPositions.map(transformKrakenPosition);
    } catch (error) {
       errors.push({
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date(),
      });
    }
  }

  return {
    trades,
    positions,
    totalTrades: trades.length,
    successCount: trades.length,
    failedCount: 0,
    errors,
  };
}

// =============================================================================
// Kraken Client
// =============================================================================

class KrakenClient {
  private readonly baseUrl = "https://demo-futures.kraken.com";
  private readonly credentials: KrakenCredentials;

  constructor(credentials: KrakenCredentials) {
    this.credentials = credentials;
  }

  /**
   * Execute a private request to Kraken API
   * Implements the logic from the user's 'trade' function
   */
  private async request<T>(endpoint: string, params: Record<string, any> = {}): Promise<T> {
    const nonce = "";
    const path = `${endpoint}`;
    const url = `${this.baseUrl}${path}`;
    
    
    // Headers construction
    const headers: any = {};
    if (this.credentials.apiPublicKey.length > 0) {
        headers["APIKey"] = this.credentials.apiPublicKey;
        // The user's code passed empty string as 'data' to getSignature
        console.log(nonce,"nonce");
        console.log(path,"path");
        console.log(url,"url");
        headers["Authent"] = this.getSignature(this.credentials.apiPrivateKey, "", nonce, path);
        
        if (nonce.length > 0) {
            headers["Nonce"] = nonce;
        }
    }

    try {
      const response = await axios({
          url: url,
          method: "GET", 
          headers: headers,
      });

      if (response.data.error && response.data.error.length > 0) {
        const errorMsg = response.data.error.join(", ");
        
        if (errorMsg.includes("EAPI:Invalid key")) {
             throw new AuthenticationError("Invalid API Key or Secret", "kraken");
        }
        
        throw new Error(`Kraken API Error: ${errorMsg}`);
      }

      return response.data;
    } catch (error) {
       if (error instanceof AuthenticationError) throw error;
       
       if (axios.isAxiosError(error)) {
        throw new NetworkError(
          `Failed to request Kraken API: ${error.message}`,
          "kraken",
          error.response?.status,
          error
        );
      }
      throw new Error(`Failed to request Kraken API: ${String(error)}`);
    }
  }

    /**
     * Generate Kraken API Signature
     * Logic matches user's 'getSignature' and 'sign' functions
     */
    private getSignature(privateKey = "", data = "", nonce = "", path = "") {
        console.log("dev");
        console.log(privateKey,data,nonce,path);
        return this.sign({
            privateKey: privateKey,
            message: createHash("sha256")
            .update(data + nonce + path.replace("/derivatives", ""))
            .digest("binary")
        })
    }

    private sign({privateKey = "", message = ""}) {
        return createHmac(
            "sha512",
            Buffer.from(privateKey, "base64")
        )
        .update(message, "binary")
        .digest("base64")
    }

    async getTrades(fromDate?: Date, toDate?: Date): Promise<Trade[]> {
        const params: Record<string, any> = {};
        if (fromDate) {
            params.start = Math.floor(fromDate.getTime() / 1000);
        }
        if (toDate) {
            params.end = Math.floor(toDate.getTime() / 1000);
        }
        
        const result = await this.request<KrakenTradesHistoryResponse>("/derivatives/api/v3/fills", params);
        console.log(result);
        return result.fills;
    }

    async getPositions(): Promise<KrakenPosition[]> {
        const result = await this.request<KrakenOpenPositionsResponse>("OpenPositions");
        return Object.values(result || {});
    }
}

// =============================================================================
// Data Transformers
// =============================================================================

function transformKrakenTrade(trade: Trade): StandardizedTrade {
    const type: StandardizedTrade["type"] = "CRYPTO"; // Kraken is primarily Crypto

    const side = trade.side === "buy" ? "BUY" : "SELL";
    const quantity = parseFloat(String(trade.size));
    const price = parseFloat(String(trade.price));
    const fees = 0;
    const entryDate = new Date(trade.fillTime);

    return {
        brokerTradeId: trade.fill_id,
        symbol: trade.symbol, // Kraken pairs like XXBTZUSD
        type,
        side,
        status: "OPEN", // Default
        entryPrice: price,
        entryQuantity: quantity,
        entryDate,
        entryFees: fees,
        source: "API_SYNC",
        rawData: { ...trade },
    };
}

function transformKrakenPosition(position: KrakenPosition): StandardizedPosition {
    const type: StandardizedPosition["type"] = "CRYPTO"; // Assuming Crypto
    
    // Position amount
    const quantity = parseFloat(position.vol);
    const cost = parseFloat(position.cost);
    const averagePrice = quantity ? cost / quantity : 0;
    
    // We don't have current price directly in position object usually, 
    // we have 'value' which is current value.
    const value = parseFloat(position.value);
    const currentPrice = quantity ? value / quantity : 0;
    
    const net = parseFloat(position.net); // Profit/Loss

    // Kraken symbols can be weird (e.g. XETHZUSD), preserving raw for now
    const symbol = position.pair;

    return {
        symbol,
        type,
        quantity,
        averagePrice,
        currentPrice,
        unrealizedPnl: net,
        unrealizedPnlPercent: cost ? (net / cost) * 100 : 0,
        rawData: { ...position },
    };
}
