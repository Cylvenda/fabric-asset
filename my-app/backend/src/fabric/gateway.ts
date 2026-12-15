import * as grpc from '@grpc/grpc-js';
import {
  connect,
  type Contract,
  type Gateway,
  hash,
  signers,
} from '@hyperledger/fabric-gateway';
import { createPrivateKey } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fabricConfig } from '../config/fabric.config.ts';

interface FabricConnection {
  gateway: Gateway;
  client: grpc.Client;
  contract: Contract;
}
// Fabric connection function
export async function connectFabric(): Promise<FabricConnection> {

    const fb = fabricConfig
    const OrgMsp = fb.mspId

  const [tlsRootCert, credentials, privateKeyPem] = await Promise.all([
    readFile(fb.tlsCertPath),
    readFile(fb.identityCertPath),
    readFile(fb.privateKeyPath),
  ]);

  const privateKey = createPrivateKey(privateKeyPem);
  const signer = signers.newPrivateKeySigner(privateKey);

  const client = new grpc.Client(
    fb.endpoint,
    grpc.credentials.createSsl(tlsRootCert),
    { 'grpc.ssl_target_name_override': fb.hostAlias },
  );

  try {
    const gateway = connect({
      client,
      identity: { mspId: OrgMsp, credentials },
      signer,
      hash: hash.sha256,
    });

    const network = gateway.getNetwork(fb.channelName);
    const contract = network.getContract(fb.chaincodeName);

    return { gateway, client, contract };
  } catch (error) {
    client.close();
    throw error;
  }
}
