import { inject, Injectable } from '@angular/core';
import { defer, from, map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { WeftWalletService } from '../wallet/weft-wallet.service';
import { Asset, AssetInput, AssetOperationError } from './asset.model';

type LedgerAsset = Record<string, unknown>;

@Injectable({ providedIn: 'root' })
export class AssetService {
  private readonly wallet = inject(WeftWalletService);
  readonly lastTransaction = this.wallet.lastTransaction;

  getAllAssets(): Observable<Asset[]> {
    return defer(() => from(this.wallet.contract().evaluateJson<unknown>('GetAllAssets'))).pipe(
      map((result) => {
        if (!Array.isArray(result)) {
          throw new AssetOperationError('The ledger returned an unexpected asset list.', 'response');
        }
        return result.map((asset) => this.mapAsset(asset));
      }),
    );
  }

  getAsset(id: string): Observable<Asset> {
    return defer(() => from(this.wallet.contract().evaluateJson<unknown>('ReadAsset', id))).pipe(
      map((asset) => this.mapAsset(asset)),
    );
  }

  createAsset(input: AssetInput): Observable<Asset> {
    return defer(() =>
      from(this.wallet.submit('CreateAsset', [
        input.id,
        input.color,
        String(input.size),
        input.owner,
        String(input.appraisedValue),
      ])),
    ).pipe(map(() => input));
  }

  updateAsset(input: AssetInput): Observable<Asset> {
    return defer(() =>
      from(this.wallet.submit('UpdateAsset', [
        input.id,
        input.color,
        String(input.size),
        input.owner,
        String(input.appraisedValue),
      ])),
    ).pipe(map(() => input));
  }

  deleteAsset(id: string): Observable<void> {
    return defer(() => from(this.wallet.submit('DeleteAsset', [id]))).pipe(map(() => undefined));
  }

  private mapAsset(value: unknown): Asset {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new AssetOperationError('The ledger returned an invalid asset record.', 'response');
    }

    const record = value as LedgerAsset;
    const id = this.text(record['ID'] ?? record['id']);
    const color = this.text(record['Color'] ?? record['color']);
    const owner = this.text(record['Owner'] ?? record['owner']);
    const size = this.number(record['Size'] ?? record['size']);
    const appraisedValue = this.number(record['AppraisedValue'] ?? record['appraisedValue']);
    if (id === null || color === null || owner === null || size === null || appraisedValue === null || !Number.isInteger(size)) {
      throw new AssetOperationError('The ledger returned an asset with invalid fields.', 'response');
    }

    return { id, color, size, owner, appraisedValue };
  }

  private text(value: unknown): string | null {
    return typeof value === 'string' ? value : null;
  }

  private number(value: unknown): number | null {
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value === 'string' && value.trim() !== '') {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) return parsed;
    }
    return null;
  }
}
