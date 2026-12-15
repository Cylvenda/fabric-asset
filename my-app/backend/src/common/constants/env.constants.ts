/* eslint-disable no-process-env */
import logger from 'jet-logger';
import { z } from 'zod';

// ========================================================================= //
//                                 CONSTANTS                                 //
// ========================================================================= //

// NOTE: These need to match the names of your ".env" files
export const NodeEnvs = {
  DEVELOPMENT: 'development',
  TEST: 'test',
  PRODUCTION: 'production',
} as const;
export type NodeEnvs = z.infer<typeof NodeEnvsEnum>;

export const Env = {
  NODE_ENV: process.env.NODE_ENV?.toLowerCase(),
  PORT: Number(process.env.PORT),
  FABRIC_PEER_ENDPOINT: process.env.FABRIC_PEER_ENDPOINT,
  FABRIC_PEER_HOST_ALIAS: process.env.FABRIC_PEER_HOST_ALIAS,
  FABRIC_MSP_ID: process.env.FABRIC_MSP_ID,
  FABRIC_CHANNEL: process.env.FABRIC_CHANNEL,
  FABRIC_CHAINCODE: process.env.FABRIC_CHAINCODE,
  FABRIC_TLS_CERT_PATH: process.env.FABRIC_TLS_CERT_PATH,
  FABRIC_IDENTITY_CERT_PATH: process.env.FABRIC_IDENTITY_CERT_PATH,
  FABRIC_PRIVATE_KEY_PATH: process.env.FABRIC_PRIVATE_KEY_PATH,
} as const;

// ========================================================================= //
//                                   EXEC                                    //
// ========================================================================= //

const NodeEnvsEnum = z.enum(NodeEnvs, 'Not a valid node environment');

const EnvSchema = z.object({
  NODE_ENV: NodeEnvsEnum,
  PORT: z.uint32('Express port must be a positive integer'),
  FABRIC_PEER_ENDPOINT: z.string().url('Invalid Fabric peer endpoint'),
  FABRIC_PEER_HOST_ALIAS: z.string().min(2).max(200),
  FABRIC_MSP_ID: z.string().min(2).max(200),
  FABRIC_CHANNEL: z.string().min(2).max(200),
  FABRIC_CHAINCODE: z.string().min(2).max(200),
  FABRIC_TLS_CERT_PATH: z.string().min(2).max(255),
  FABRIC_IDENTITY_CERT_PATH: z.string().min(2).max(255),
  FABRIC_PRIVATE_KEY_PATH: z.string().min(2).max(255),
});

// ===================== Validate Environment Variables ==================== //

{
  try {
    EnvSchema.parse(Env);
  } catch (err) {
    logger.err(err);
    throw err;
  }
}
