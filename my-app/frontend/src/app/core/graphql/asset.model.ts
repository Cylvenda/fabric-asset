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

export class GraphqlOperationError extends Error {
  constructor(
    message: string,
    readonly kind: 'graphql' | 'network',
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'GraphqlOperationError';
  }
}
