
import type { AssetService } from '../../modules/assets/asset.service.ts';

export interface GraphQLContext {
  assetService: Pick<AssetService, 'createAsset' | 'getAsset' | 'getAllAssets' | 'updateAsset' | 'deleteAsset'>;
}
