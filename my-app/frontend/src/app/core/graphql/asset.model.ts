export interface Asset {
  id: string;
  color: string;
  size: number;
  owner: string;
  appraisedValue: number;
}

export interface AssetInput {
  id: string;
  color: string;
  size: number;
  owner: string;
  appraisedValue: number;
}

export class AssetOperationError extends Error {
  constructor(
    message: string,
    readonly kind: 'ledger' | 'response',
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'AssetOperationError';
  }
}
