import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { Asset } from '#src/modules/assets/asset.types.ts';
import type { GraphQLContext } from '#src/graphql/context/context.ts';
import { resolvers } from '#src/graphql/resolvers.ts';

const asset: Asset = {
  id: 'asset-1',
  color: 'blue',
  size: 12,
  owner: 'Example owner',
  appraisedValue: 125.5,
};

describe('Asset GraphQL resolvers', () => {
  it('confirms deletion only after the asset service succeeds', async () => {
    let deletedId: string | undefined;
    const context: GraphQLContext = {
      assetService: {
        createAsset: () => Promise.resolve(),
        getAsset: () => Promise.resolve(asset),
        getAllAssets: () => Promise.resolve([asset]),
        updateAsset: () => Promise.resolve(),
        deleteAsset: ({ id }) => {
          deletedId = id;
          return Promise.resolve();
        },
      },
    };

    await assert.doesNotReject(async () => {
      const result = await resolvers.Mutation.deleteAsset(undefined, { id: asset.id }, context);

      assert.equal(result, true);
    });
    assert.equal(deletedId, asset.id);
  });

  it('propagates failed deletion transactions', async () => {
    const context: GraphQLContext = {
      assetService: {
        createAsset: () => Promise.resolve(),
        getAsset: () => Promise.resolve(asset),
        getAllAssets: () => Promise.resolve([asset]),
        updateAsset: () => Promise.resolve(),
        deleteAsset: () => Promise.reject(new Error('Ledger transaction failed.')),
      },
    };

    await assert.rejects(
      resolvers.Mutation.deleteAsset(undefined, { id: asset.id }, context),
      /Ledger transaction failed\./,
    );
  });
});
