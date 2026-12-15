
import type { GraphQLContext } from './context/context.ts';

export const resolvers = {
  Query: {
    getAsset: async (
      _: unknown,
      args: { id: string },
      context: GraphQLContext,
    ) => {
      return context.assetService.getAsset({
        id: args.id,
      });
    },

    getAllAssets: async (
      _: unknown,
      __: unknown,
      context: GraphQLContext,
    ) => {
      return context.assetService.getAllAssets();
    },
  },

  Mutation: {
    createAsset: async (
      _: unknown,
      args: {
        id: string;
        color: string;
        size: number;
        owner: string;
        appraisedValue: number;
      },
      context: GraphQLContext,
    ) => {
      await context.assetService.createAsset(args);
      return args;
    },

    updateAsset: async (
      _: unknown,
      args: {
        id: string;
        color: string;
        size: number;
        owner: string;
        appraisedValue: number;
      },
      context: GraphQLContext,
    ) => {
      await context.assetService.updateAsset(args);
      return args;
    },

    deleteAsset: async (
      _: unknown,
      args: { id: string },
      context: GraphQLContext,
    ) => {
      await context.assetService.deleteAsset({
        id: args.id,
      });
      return true;
    },
  },
};
