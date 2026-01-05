export interface KrakenCredentials {
  apiPublicKey: string;
  apiPrivateKey: string;
}

export interface Trade {
  fill_id: string;
  symbol: string;
  side: "buy" | "sell";
  order_id: string;
  cliOrdId: string;
  size: number;
  price: number;
  fillTime: string; // ISO timestam
  fillType: "maker" | "taker";
}

export interface KrakenPosition {
  ordertxid: string;
  pair: string;
  time: number;
  type: "buy" | "sell";
  ordertype: string;
  cost: string;
  fee: string;
  vol: string;
  vol_closed: string;
  margin: string;
  value: string;
  net: string;
  misc: string;
  oflags: string;
}



export interface KrakenOpenPositionsResponse {
  [txid: string]: KrakenPosition;
}

export interface KrakenAPIResponse<T> {
  error: string[];
  result: T;
}


export interface KrakenCredentials {
  apiPublicKey: string;
  apiPrivateKey: string;
}

export interface KrakenTrade {
  ordertxid: string;
  postxid: string;
  pair: string;
  time: number;
  type: "buy" | "sell";
  ordertype: string;
  price: string;
  cost: string;
  fee: string;
  vol: string;
  margin: string;
  misc: string;
}

export interface KrakenPosition {
  ordertxid: string;
  pair: string;
  time: number;
  type: "buy" | "sell";
  ordertype: string;
  cost: string;
  fee: string;
  vol: string;
  vol_closed: string;
  margin: string;
  value: string;
  net: string;
  misc: string;
  oflags: string;
}

export interface KrakenTradesHistoryResponse {
  fills: Trade[];
}


export interface KrakenAPIResponse<T> {
  error: string[];
  result: T;
}
