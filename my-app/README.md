# Fabric Asset Manager

Asset ledger operations are initiated in Angular through the local
`fabric-weft` `@weftwallet/sdk`. The browser extension owns the enrolled
identity and prompts for approval for **every** evaluation and submission.
Approved transactions are signed by Weft and sent to the organization's
offline-signing relay; neither the Angular app nor this Node.js backend reads
or receives a private key.

The backend now serves its health endpoint only. Its former GraphQL Fabric
operations are disabled so there is no server-side identity that can submit
transactions without a wallet approval.

## Local setup

1. Start Fabric's sample network and deploy the existing `basic` chaincode:

   ```sh
   cd ../fabric-samples/test-network
   ./network.sh up createChannel -c mychannel -ca
   ./network.sh deployCC -ccn basic -ccp ../asset-transfer-basic/chaincode-typescript -ccl typescript
   ```

2. Start a Fabric-Weft relay configured for the Org1 peer. The relay needs the
   peer TLS CA certificate and host alias, and should allow the Angular origin
   (`http://localhost:4200`) and `Org1MSP`. See
   [`fabric-weft` relay setup](../fabric-weft/apps/docs/src/content/docs/operators/relay.md).
   The relay, not this application backend, connects to Fabric Gateway in
   offline-signing mode.

3. Build and load the Weft browser extension from the local
   [`fabric-weft`](../fabric-weft) checkout following its
   [installation guide](../fabric-weft/apps/docs/src/content/docs/start/install.md).
   In Weft, configure the network to use the relay, `Org1MSP`, and channel
   `mychannel`; import the already-enrolled X.509 identity using Weft's
   **Import PEM** flow. Keep the key inside Weft and never paste it into this
   application or its backend.

4. Start the Node.js backend and Angular frontend in separate terminals:

   ```sh
   cd my-app/backend && npm run dev
   cd my-app/frontend && npm start
   ```

   Open `http://localhost:4200`, choose **Connect Wallet**, and approve the
   site's connection in Weft. The active certificate name, MSP ID, network,
   and channel appear in the application header.

The Angular TypeScript aliases point at the local Weft SDK and protocol source.
Keep the `fabric-weft` checkout next to `my-app` as in this repository layout.
The application targets `mychannel` and chaincode `basic` in its Angular
environment files; change those public names if your deployment differs.

### Import PEM form values

To import the existing local test identity with Weft's **Import PEM** form:

| Field | Local test-network value |
|---|---|
| Certificate (PEM) | Contents of `fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/User1@org1.example.com/msp/signcerts/cert.pem` |
| Private key (PKCS#8 PEM) | Contents of `fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/User1@org1.example.com/msp/keystore/14007b7f5d866f1f9273c376ea0f107e695788661c2461a537f32bc2d4e73276_sk` |
| MSP ID | `Org1MSP` |
| Channels | `mychannel` |
| Relay URL | `http://localhost:8787` |
| CA URL (for renewals) | `http://localhost:7080`, if the local CA proxy is running; otherwise leave empty for an import-only identity |
| CA name | `ca-org1` |
| Network name | `Fabric test network` |

The private key file must be in PKCS#8 PEM form. Weft's import page rejects
keys beginning with `-----BEGIN EC PRIVATE KEY-----`; convert one of those to
PKCS#8 before importing.

Do not enter, log, or send the private key through this application or the
Node.js backend. Paste it only into the Weft extension's local Import PEM form.
After successful import, delete the generated key copy/file from any temporary
application area according to your local key-handling policy.

## Transaction behavior

Asset reads use `evaluateJson`; Create, Update, and Delete use `submit` from
`@weftwallet/sdk`. Weft's own approval window shows the operation, chaincode,
function, arguments, network/channel, and signing identity; its rejection path
does not submit the request. Successful responses display the committed
transaction ID, validation status, and block number. The app does not draw a
separate confirmation dialog.

Weft must be available in a supported Chromium browser and the configured
relay must be reachable from it. Its provider is injected on HTTPS pages and
localhost. The Node backend is not part of the Fabric transaction path.

## Validation

Run the frontend unit tests/build and backend tests/typecheck:

```sh
cd my-app/frontend && npm test -- --watch=false && npm run build
cd my-app/backend && npm test && npm run typecheck
```

End-to-end ledger approval still requires the Fabric test network, the Weft
extension unlocked with the existing identity, and a running relay. A rejected
CreateAsset request should leave the ledger unchanged; an approved request
should return a `VALID` status and block number from Weft.


-----BEGIN CERTIFICATE-----
MIICrDCCAlKgAwIBAgIUEZtnmuUm+jFUsZjxLmv9FX6PemcwCgYIKoZIzj0EAwIw
cDELMAkGA1UEBhMCVVMxFzAVBgNVBAgTDk5vcnRoIENhcm9saW5hMQ8wDQYDVQQH
EwZEdXJoYW0xGTAXBgNVBAoTEG9yZzEuZXhhbXBsZS5jb20xHDAaBgNVBAMTE2Nh
Lm9yZzEuZXhhbXBsZS5jb20wHhcNMjYxMjE2MDgwNjAwWhcNMjcxMjE2MDgxMTAw
WjBdMQswCQYDVQQGEwJVUzEXMBUGA1UECBMOTm9ydGggQ2Fyb2xpbmExFDASBgNV
BAoTC0h5cGVybGVkZ2VyMQ8wDQYDVQQLEwZjbGllbnQxDjAMBgNVBAMTBXVzZXIx
MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEGcBcfo+wFDhrCDkTECi3jtZakzaj
/0Ne4JBJB472qbGHVRidvv+9AMXxUPXCqWrmMvUhBNrPoBArOHuKxLLT+qOB3DCB
2TAOBgNVHQ8BAf8EBAMCB4AwDAYDVR0TAQH/BAIwADAdBgNVHQ4EFgQUePjDdmVd
CG1CyN0wqXENdgNFhDEwHwYDVR0jBBgwFoAUIameFsEOZDMxvi1LHdDvGDYO43Uw
HwYDVR0RBBgwFoIUZWdvdnJpZGMtVm9zdHJvLTM2NzAwWAYIKgMEBQYHCAEETHsi
YXR0cnMiOnsiaGYuQWZmaWxpYXRpb24iOiIiLCJoZi5FbnJvbGxtZW50SUQiOiJ1
c2VyMSIsImhmLlR5cGUiOiJjbGllbnQifX0wCgYIKoZIzj0EAwIDSAAwRQIhAKJj
9Kcx3lJ78MwnLXD2IcQwN2g5Cr3HirijHWWae97zAiAf4OM7jNEDtiLpOysBiQnY
iKR8wJfz2CVtTZcFbaPC6w==
-----END CERTIFICATE-----

-----BEGIN PRIVATE KEY-----
MIGHAgEAMBMGByqGSM49AgEGCCqGSM49AwEHBG0wawIBAQQgqqZPkDH6t1Cn1Odh
VAQxAWc9A+bK+L86rQMzRaNcPPqhRANCAAQZwFx+j7AUOGsIORMQKLeO1lqTNqP/
Q17gkEkHjvapsYdVGJ2+/70AxfFQ9cKpauYy9SEE2s+gECs4e4rEstP6
-----END PRIVATE KEY-----

MSP ID: Org1MSP
Channels: mychannel
Relay: http://localhost:8787
CA URL: http://localhost:7080 if the proxy is running
CA name: ca-org1
Network: Fabric test network