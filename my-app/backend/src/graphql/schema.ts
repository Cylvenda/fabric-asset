export const typeDefs = `
  type Asset {
    id: ID!
    color: String!
    size: Int!
    owner: String!
    appraisedValue: Float!
  }

  type Query {
    getAsset(id: ID!): Asset!
    getAllAssets: [Asset!]!
  }

  type Mutation {
    createAsset(
      id: ID!
      color: String!
      size: Int!
      owner: String!
      appraisedValue: Float!
    ): Asset!

    updateAsset(
      id: ID!
      color: String!
      size: Int!
      owner: String!
      appraisedValue: Float!
    ): Asset!

    deleteAsset(id: ID!): Boolean!
  }
`;
