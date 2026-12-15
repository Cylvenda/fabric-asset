import { gql } from 'apollo-angular';

export const GET_ALL_ASSETS = gql`
  query GetAllAssets {
    getAllAssets {
      id
      color
      size
      owner
      appraisedValue
    }
  }
`;

export const GET_ASSET = gql`
  query GetAsset($getAssetId: ID!) {
    getAsset(id: $getAssetId) {
      id
      color
      size
      owner
      appraisedValue
    }
  }
`;

export const CREATE_ASSET = gql`
  mutation CreateAsset(
    $createAssetId: ID!
    $color: String!
    $size: Int!
    $owner: String!
    $appraisedValue: Float!
  ) {
    createAsset(
      id: $createAssetId
      color: $color
      size: $size
      owner: $owner
      appraisedValue: $appraisedValue
    ) {
      id
      color
      size
      owner
      appraisedValue
    }
  }
`;

export const UPDATE_ASSET = gql`
  mutation UpdateAsset(
    $updateAssetId: ID!
    $updateAssetColor2: String!
    $updateAssetSize2: Int!
    $updateAssetOwner2: String!
    $updateAssetAppraisedValue2: Float!
  ) {
    updateAsset(
      id: $updateAssetId
      color: $updateAssetColor2
      size: $updateAssetSize2
      owner: $updateAssetOwner2
      appraisedValue: $updateAssetAppraisedValue2
    ) {
      id
      color
      size
      owner
      appraisedValue
    }
  }
`;

export const DELETE_ASSET = gql`
  mutation DeleteAsset($deleteAssetId: ID!) {
    deleteAsset(id: $deleteAssetId)
  }
`;
