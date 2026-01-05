export class BrokerSDKError extends Error {
  constructor(
    message: string,
    public readonly brokerId?: string
  ) {
    super(message);
    this.name = "BrokerSDKError";
  }
}

export class ValidationError extends BrokerSDKError {
  constructor(message: string, brokerId?: string) {
    super(message, brokerId);
    this.name = "ValidationError";
  }
}

export class AuthenticationError extends BrokerSDKError {
  constructor(message: string, brokerId?: string) {
    super(message, brokerId);
    this.name = "AuthenticationError";
  }
}

export class NotImplementedError extends BrokerSDKError {
  constructor(message: string, brokerId?: string) {
    super(message, brokerId);
    this.name = "NotImplementedError";
  }
}

export class NetworkError extends BrokerSDKError {
  constructor(
    message: string,
    brokerId?: string,
    public readonly statusCode?: number,
    public readonly originalError?: Error
  ) {
    super(message, brokerId);
    this.name = "NetworkError";
  }
}
