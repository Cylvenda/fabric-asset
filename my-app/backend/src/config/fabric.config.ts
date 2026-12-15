
function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export const fabricConfig = {
  endpoint: getRequiredEnv('FABRIC_PEER_ENDPOINT'),
  hostAlias: getRequiredEnv('FABRIC_PEER_HOST_ALIAS'),
  mspId: getRequiredEnv('FABRIC_MSP_ID'),
  channelName: getRequiredEnv('FABRIC_CHANNEL'),
  chaincodeName: getRequiredEnv('FABRIC_CHAINCODE'),

  tlsCertPath: getRequiredEnv('FABRIC_TLS_CERT_PATH'),
  identityCertPath: getRequiredEnv('FABRIC_IDENTITY_CERT_PATH'),
  privateKeyPath: getRequiredEnv('FABRIC_PRIVATE_KEY_PATH'),
};

