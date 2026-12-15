import { TestBed } from '@angular/core/testing';
import { Apollo } from 'apollo-angular';
import { firstValueFrom, of } from 'rxjs';
import { Asset, AssetInput } from './asset.model';
import { AssetService } from './asset.service';

describe('AssetService', () => {
  const asset: Asset = {
    id: 'asset-1',
    color: 'blue',
    size: 12,
    owner: 'Example owner',
    appraisedValue: 125.5,
  };
  const apollo = {
    query: vi.fn(),
    mutate: vi.fn(),
  };
  let service: AssetService;

  beforeEach(() => {
    apollo.query.mockReset();
    apollo.mutate.mockReset();
    TestBed.configureTestingModule({
      providers: [AssetService, { provide: Apollo, useValue: apollo }],
    });
    service = TestBed.inject(AssetService);
  });

  it('returns only records provided by the GetAllAssets backend response', async () => {
    apollo.query.mockReturnValue(of({ data: { getAllAssets: [asset] } }));

    await expect(firstValueFrom(service.getAllAssets())).resolves.toEqual([asset]);
    expect(apollo.query).toHaveBeenCalledWith(
      expect.objectContaining({ fetchPolicy: 'network-only', errorPolicy: 'all' }),
    );
  });

  it('sends the documented create variables and returns the backend asset', async () => {
    const input: AssetInput = asset;
    apollo.mutate.mockReturnValue(of({ data: { createAsset: asset } }));

    await expect(firstValueFrom(service.createAsset(input))).resolves.toEqual(asset);
    expect(apollo.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        variables: {
          createAssetId: 'asset-1',
          color: 'blue',
          size: 12,
          owner: 'Example owner',
          appraisedValue: 125.5,
        },
      }),
    );
  });

  it('does not report deletion as successful unless the backend confirms true', async () => {
    apollo.mutate.mockReturnValue(of({ data: { deleteAsset: false } }));

    await expect(firstValueFrom(service.deleteAsset('asset-1'))).rejects.toMatchObject({
      kind: 'graphql',
      message: expect.any(String),
    });
  });
});
