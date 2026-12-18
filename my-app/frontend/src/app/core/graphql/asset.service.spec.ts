import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { Asset, AssetInput } from './asset.model';
import { AssetService } from './asset.service';
import { WeftWalletService } from '../wallet/weft-wallet.service';

describe('AssetService', () => {
  const asset: Asset = {
    id: 'asset-1',
    color: 'blue',
    size: 12,
    owner: 'Example owner',
    appraisedValue: 125.5,
  };
  const contract = {
    evaluateJson: vi.fn(),
  };
  const wallet = {
    contract: vi.fn(() => contract),
    lastTransaction: vi.fn(),
    submit: vi.fn(),
  };
  let service: AssetService;

  beforeEach(() => {
    contract.evaluateJson.mockReset();
    wallet.contract.mockClear();
    wallet.submit.mockReset();
    TestBed.configureTestingModule({
      providers: [AssetService, { provide: WeftWalletService, useValue: wallet }],
    });
    service = TestBed.inject(AssetService);
  });

  it('evaluates and maps chaincode asset fields through the active wallet', async () => {
    contract.evaluateJson.mockResolvedValue([
      { ID: 'asset-1', Color: 'blue', Size: 12, Owner: 'Example owner', AppraisedValue: 125.5 },
    ]);

    await expect(firstValueFrom(service.getAllAssets())).resolves.toEqual([asset]);
    expect(wallet.contract).toHaveBeenCalledOnce();
    expect(contract.evaluateJson).toHaveBeenCalledWith('GetAllAssets');
  });

  it('submits CreateAsset through Weft and returns only after it resolves', async () => {
    const input: AssetInput = asset;
    wallet.submit.mockResolvedValue({
      transactionId: 'tx-1',
      blockNumber: '7',
      status: 'VALID',
    });

    await expect(firstValueFrom(service.createAsset(input))).resolves.toEqual(asset);
    expect(wallet.submit).toHaveBeenCalledWith('CreateAsset', ['asset-1', 'blue', '12', 'Example owner', '125.5']);
  });

  it('propagates wallet rejection without reporting a successful asset write', async () => {
    wallet.submit.mockRejectedValue(Object.assign(new Error('User rejected the transaction.'), { code: 4001 }));

    await expect(firstValueFrom(service.createAsset(asset))).rejects.toMatchObject({
      code: 4001,
      message: 'User rejected the transaction.',
    });
  });
});
