import { getContract } from '#src/fabric/fabric-connection.ts';
import { TextDecoder } from 'node:util';

import type {
  Asset,
  AssetQueryInput,
  CreateAssetInput,
  UpdateAssetInput,
} from './asset.types.ts';

interface LedgerAsset {
  ID: string;
  Color: string;
  Size: number;
  Owner: string;
  AppraisedValue: number;
}

const utf8Decoder = new TextDecoder();

export class AssetService {
  private contract = getContract();


    // Create a new asset
  async createAsset(input: CreateAssetInput): Promise<void> {
    const contract = await this.contract;
    await contract.submitTransaction(
      'CreateAsset',
      input.id,
      input.color,
      String(input.size),
      input.owner,
      String(input.appraisedValue),
    );
  }


    // Retrieve an asset by ID
  async getAsset(input: AssetQueryInput): Promise<Asset> {
    const contract = await this.contract;
    const result = await contract.evaluateTransaction('ReadAsset', input.id);
    const asset = JSON.parse(utf8Decoder.decode(result)) as LedgerAsset;

    return {
      id: asset.ID,
      color: asset.Color,
      size: asset.Size,
      owner: asset.Owner,
      appraisedValue: asset.AppraisedValue,
    };
  }


    // Retrieve all assets
  async getAllAssets(): Promise<Asset[]> {
    const contract = await this.contract;
    const result = await contract.evaluateTransaction('GetAllAssets');

    return JSON.parse(utf8Decoder.decode(result)) as Asset[];
  }

  //   Update an existing asset
  async updateAsset(input: UpdateAssetInput): Promise<void> {
    const contract = await this.contract;
    await contract.submitTransaction(
      'UpdateAsset',
      input.id,
      input.color ?? '',
      String(input.size ?? ''),
      input.owner ?? '',
      String(input.appraisedValue ?? ''),
    );
  }

  // Delete an asset
  async deleteAsset(input: AssetQueryInput): Promise<void> {
    const contract = await this.contract;
    await contract.submitTransaction('DeleteAsset', input.id);
  }
}
