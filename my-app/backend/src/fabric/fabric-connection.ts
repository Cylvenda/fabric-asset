import type * as grpc from '@grpc/grpc-js';
import type { Contract, Gateway } from '@hyperledger/fabric-gateway';

import { connectFabric } from '../fabric/gateway.ts';

interface FabricConnection {
  gateway: Gateway;
  client: grpc.Client;
  contract: Contract;
}

let fabricConnection: FabricConnection | null = null;

let connectionPromise: Promise<FabricConnection> | null = null;

// Establish or reuse an existing Fabric connection.
export async function getFabricConnection(): Promise<FabricConnection> {
  if (fabricConnection) {
    return fabricConnection;
  }

  if (!connectionPromise) {
    connectionPromise = connectFabric()
      .then((connection) => {
        fabricConnection = connection;
        return connection;
      })
      .catch((error) => {
        connectionPromise = null;
        throw error;
      });
  }

  return connectionPromise;
}

// Get the deployed chaincode contract.
export async function getContract(): Promise<Contract> {
  const connection = await getFabricConnection();

  return connection.contract;
}

// Close Fabric Gateway connection.
export function disconnectFabric(): void {
  if (!fabricConnection) {
    return;
  }
  fabricConnection.gateway.close();
  fabricConnection.client.close();

  fabricConnection = null;
  connectionPromise = null;
}
