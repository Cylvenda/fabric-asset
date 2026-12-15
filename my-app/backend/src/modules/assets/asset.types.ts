export interface Asset {
  id: string;
  color: string;
  size: number;
  owner: string;
  appraisedValue: number;
}

export interface CreateAssetInput {
  id: string;
  color: string;
  size: number;
  owner: string;
  appraisedValue: number;
}

export interface UpdateAssetInput {
  id: string;
  color?: string;
  size?: number;
  owner?: string;
  appraisedValue?: number;
}

export interface DeleteAssetInput {
  id: string;
}

export interface AssetQueryInput {
  id: string;
}