import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import app from '#src/server.ts';

describe('Fabric wallet transaction boundary', () => {
  it('does not expose the legacy server-side GraphQL transaction endpoint', async () => {
    const response = await request(app)
      .post('/graphql')
      .send({ query: 'mutation { createAsset(id: "asset-x") { id } }' });

    assert.equal(response.status, 404);
  });
});
