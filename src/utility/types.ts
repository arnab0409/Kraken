/**
 * Standardized trade format (output from all ingestion methods)
 */
export interface StandardizedTrade {
  brokerTradeId?: string;
  symbol: string;

  type: "STOCK" | "OPTION" | "FUTURES" | "CRYPTO" | "FOREX";
  side: "BUY" | "SELL";
  status: "OPEN" | "CLOSED" | "CANCELLED";

  entryPrice: number;
  entryQuantity: number;
  entryDate: Date;
  entryFees: number;

  exitPrice?: number;
  exitQuantity?: number;
  exitDate?: Date;
  exitFees?: number;

  optionType?: "CALL" | "PUT";
  strikePrice?: number;
  expiryDate?: Date;

  realizedPnl?: number;

  source: "MANUAL" | "CSV_IMPORT" | "API_SYNC";

  rawData?: Record<string, unknown>;
}

/**
 * Manual trade entry input (from user form)
 */
export interface ManualTradeInput {
  symbol: string;
  type: StandardizedTrade["type"];
  side: StandardizedTrade["side"];

  entryPrice: number;
  entryQuantity: number;
  entryDate: string | Date;
  entryFees?: number;

  exitPrice?: number;
  exitQuantity?: number;
  exitDate?: string | Date;
  exitFees?: number;

  optionType?: "CALL" | "PUT";
  strikePrice?: number;
  expiryDate?: string | Date;

  tags?: string[];
  notes?: string;
  strategy?: string;
  setup?: string;
}

export type CSVRow = Record<string, string | number | undefined>;

export interface CSVParseError {
  row: number;
  error: string;
  rawData: CSVRow;
}

export interface CSVParseResult {
  trades: StandardizedTrade[];
  errors: CSVParseError[];
  totalRows: number;
  successCount: number;
  failedCount: number;
}

export interface APISyncOptions {
  fromDate?: Date;
  toDate?: Date;
  includeOpenPositions?: boolean;
}

export interface StandardizedPosition {
  symbol: string;
  type: StandardizedTrade["type"];
  quantity: number;
  averagePrice: number;
  currentPrice: number;
  unrealizedPnl: number;
  unrealizedPnlPercent: number;

  optionType?: "CALL" | "PUT";
  strikePrice?: number;
  expiryDate?: Date;

  rawData?: Record<string, unknown>;
}

export interface APISyncError {
  tradeId?: string;
  error: string;
  timestamp: Date;
}

export interface APISyncResult {
  trades: StandardizedTrade[];
  positions?: StandardizedPosition[];
  totalTrades: number;
  successCount: number;
  failedCount: number;
  errors: APISyncError[];
}



export interface BrokerCapabilities {
  supportsManualEntry: boolean;
  supportsCSVImport: boolean;
  supportsAPISync: boolean;

  supportsHistoricalData?: boolean;
  supportsPositions?: boolean;
  maxHistoricalDays?: number;
  rateLimitPerSecond?: number;

  supportedInstruments: StandardizedTrade["type"][];
}

export interface CSVColumnMapping {
  symbol: string | string[];
  type?: string | string[];
  side: string | string[];
  entryPrice: string | string[];
  entryQuantity: string | string[];
  entryDate: string | string[];
  entryFees?: string | string[];
  exitPrice?: string | string[];
  exitQuantity?: string | string[];
  exitDate?: string | string[];
  exitFees?: string | string[];
  optionType?: string | string[];
  strikePrice?: string | string[];
  expiryDate?: string | string[];
}

export interface BrokerConfig {
  id: string;
  name: string;
  slug: string;
  country: string;
  logo?: string;
  description?: string;

  capabilities: BrokerCapabilities;

  csvConfig: {
    columnMapping: CSVColumnMapping;
    dateFormat: string;
    delimiter: "," | ";" | "\t";
    hasHeader: boolean;
    skipRows?: number;
    sideMapping?: Record<string, StandardizedTrade["side"]>;
    typeMapping?: Record<string, StandardizedTrade["type"]>;
  };

  apiConfig?: {
    requiredCredentials: Array<{
      name: string;
      type: "text" | "password" | "apikey";
      label: string;
      placeholder?: string;
      helpText?: string;
    }>;
    authType: "oauth" | "api_key" | "token";
  };
}
