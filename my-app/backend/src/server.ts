
import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';

import helmet from 'helmet';
import logger from 'jet-logger';
import morgan from 'morgan';

import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express5';

import { RouteError } from '#src/common/classes/route-errors.ts';
import HttpStatusCodes from '#src/common/constants/HttpStatusCodes.ts';

import { Env, NodeEnvs } from './common/constants/env.constants.ts';

import { typeDefs } from './graphql/schema.ts';
import { resolvers } from './graphql/resolvers.ts';
import { AssetService } from './modules/assets/asset.service.ts';
import { getContract } from './fabric/fabric-connection.ts';

// ========================================================================= //
//                                   EXEC                                    //
// ========================================================================= //

const app = express();

// =============================== Middleware ============================== //

if (Env.NODE_ENV === NodeEnvs.DEVELOPMENT) {
  app.use(morgan('dev'));
}

if (Env.NODE_ENV === NodeEnvs.PRODUCTION) {
  app.use(helmet());
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =============================== GraphQL ================================= //

const apolloServer = new ApolloServer({
  typeDefs,
  resolvers,
  formatError: (formattedError) => ({
    message: formattedError.message,
    extensions: { code: formattedError.extensions?.code },
  }),
});

await apolloServer.start();

app.use(
  '/graphql',
  expressMiddleware(apolloServer, {
    context: async () => ({
      contract: await getContract(),
      assetService: new AssetService(),
    }),
  }),
);

// =============================== REST APIs =============================== /

// =============================== Health Check ============================= //

app.get('/health', (_: Request, res: Response) => {
  return res.status(HttpStatusCodes.OK).json({
    success: true,
    message: 'Server is running successfully',
  });
});

// =============================== Error Handler ============================ //

app.use(
  (err: Error, _: Request, res: Response, _next: NextFunction) => {
    if (err instanceof RouteError) {
      return res.status(err.status).json({
        error: err.message,
        errors: err.errors,
      });
    }

    if ('type' in err) {
      if (err.type === 'entity.parse.failed') {
        return res.status(HttpStatusCodes.BAD_REQUEST).json({
          error: 'Invalid JSON',
        });
      }

      if (err.type === 'entity.too.large') {
        return res.status(HttpStatusCodes.PAYLOAD_TOO_LARGE).json({
          error: 'Request body too large',
        });
      }
    }

    if (Env.NODE_ENV !== NodeEnvs.TEST) {
      logger.err(err, true);
    }

    return res.status(HttpStatusCodes.INTERNAL_SERVER_ERROR).json({
      error: 'Internal Server Error',
    });
  },
);

export default app;
