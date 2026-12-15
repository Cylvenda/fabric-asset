import { inject, Injectable } from '@angular/core';
import { Apollo } from 'apollo-angular';
import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { Observable, catchError, defer, map, throwError } from 'rxjs';
import {
  CREATE_ASSET,
  DELETE_ASSET,
  GET_ALL_ASSETS,
  GET_ASSET,
  UPDATE_ASSET,
} from './asset.operations';
import { Asset, AssetInput, GraphqlOperationError } from './asset.model';
import { environment } from '../../../environments/environment';

interface GetAllAssetsData {
  getAllAssets: Asset[] | null;
}

interface GetAssetData {
  getAsset: Asset | null;
}

interface AssetMutationData {
  createAsset?: Asset | null;
  updateAsset?: Asset | null;
}

interface DeleteAssetData {
  deleteAsset: boolean;
}

interface OperationResponse<T> {
  data?: T | null;
  error?: unknown;
}

@Injectable({ providedIn: 'root' })
export class AssetService {
  private readonly apollo = inject(Apollo);

  readonly endpoint = environment.graphqlEndpoint;

  getAllAssets(): Observable<Asset[]> {
    return this.apollo
      .query<GetAllAssetsData>({ query: GET_ALL_ASSETS, fetchPolicy: 'network-only', errorPolicy: 'all' })
      .pipe(
        this.trackResponse(),
        map((data) => {
          if (!Array.isArray(data?.getAllAssets)) {
            if (data?.getAllAssets === null) return [];
            throw new GraphqlOperationError('The asset service returned an unexpected asset list response.', 'graphql');
          }
          return data.getAllAssets;
        }),
      );
  }

  getAsset(id: string): Observable<Asset> {
    return this.apollo
      .query<GetAssetData>({
        query: GET_ASSET,
        variables: { getAssetId: id },
        fetchPolicy: 'network-only',
        errorPolicy: 'all',
      })
      .pipe(
        this.trackResponse(),
        map((data) => {
          if (!data?.getAsset) {
            throw new GraphqlOperationError(`Asset "${id}" was not found or no asset record was returned.`, 'graphql');
          }
          return data.getAsset;
        }),
      );
  }

  createAsset(input: AssetInput): Observable<Asset> {
    return this.trackMutation(
      () =>
        this.apollo.mutate<AssetMutationData>({
          mutation: CREATE_ASSET,
          variables: {
            createAssetId: input.id,
            color: input.color,
            size: input.size,
            owner: input.owner,
            appraisedValue: input.appraisedValue,
          },
          errorPolicy: 'all',
        }),
      (data) => this.requireAsset(data?.createAsset, 'create'),
    );
  }

  updateAsset(input: AssetInput): Observable<Asset> {
    return this.trackMutation(
      () =>
        this.apollo.mutate<AssetMutationData>({
          mutation: UPDATE_ASSET,
          variables: {
            updateAssetId: input.id,
            updateAssetColor2: input.color,
            updateAssetSize2: input.size,
            updateAssetOwner2: input.owner,
            updateAssetAppraisedValue2: input.appraisedValue,
          },
          errorPolicy: 'all',
        }),
      (data) => this.requireAsset(data?.updateAsset, 'update'),
    );
  }

  deleteAsset(id: string): Observable<void> {
    return this.trackMutation(
      () =>
        this.apollo.mutate<DeleteAssetData>({
          mutation: DELETE_ASSET,
          variables: { deleteAssetId: id },
          errorPolicy: 'all',
        }),
      (data) => {
        if (data?.deleteAsset !== true) {
          throw new GraphqlOperationError('The asset service did not confirm deletion.', 'graphql');
        }
      },
    );
  }

  private requireAsset(asset: Asset | null | undefined, action: string): Asset {
    if (!asset || typeof asset.id !== 'string') {
      throw new GraphqlOperationError(`The asset service returned no asset after the ${action} operation.`, 'graphql');
    }
    return asset;
  }

  private trackMutation<T, R>(
    source: () => Observable<OperationResponse<T>>,
    verify: (data: T | null | undefined) => R,
  ): Observable<R> {
    return defer(source).pipe(
      this.trackResponse(),
      map((data) => verify(data)),
      catchError((error: unknown) => throwError(() => this.normalizeError(error))),
    );
  }

  private trackResponse<T>(): (source: Observable<OperationResponse<T>>) => Observable<T | null | undefined> {
    return (source) =>
      source.pipe(
        map((response) => {
          if (response.error) throw this.normalizeError(response.error);
          return response.data;
        }),
        catchError((error: unknown) => throwError(() => this.normalizeError(error))),
      );
  }

  private normalizeError(error: unknown): GraphqlOperationError {
    if (error instanceof GraphqlOperationError) return error;
    if (CombinedGraphQLErrors.is(error)) {
      const message = error.errors.map((item) => item.message).filter(Boolean).join('; ');
      return new GraphqlOperationError(message || 'The asset operation failed.', 'graphql', error);
    }
    if (error instanceof Error) {
      return new GraphqlOperationError(error.message || 'The asset service request failed.', 'network', error);
    }
    return new GraphqlOperationError('The asset service returned an unknown error.', 'network', error);
  }
}
