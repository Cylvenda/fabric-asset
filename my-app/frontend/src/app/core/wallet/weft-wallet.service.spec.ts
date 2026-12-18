import { TestBed } from '@angular/core/testing';
import {
  ErrorCode,
  WeftClient,
  WeftError,
  WeftNotInstalledError,
  type IdentitySummary,
  type NetworkSummary,
} from '@weftwallet/sdk';
import { WeftWalletService, WEFT_CLIENT_FACTORY } from './weft-wallet.service';

describe('WeftWalletService', () => {
  const identity: IdentitySummary = {
    id: 'identity-1',
    name: 'User1',
    mspId: 'Org1MSP',
    role: 'client',
    attributes: {},
    issuer: 'Org1 CA',
    notAfter: '2030-01-01T00:00:00.000Z',
    fingerprint: 'AA:BB',
    certificate: 'public-certificate',
  };
  const network: NetworkSummary = {
    id: 'network-1',
    name: 'Org1',
    mspId: 'Org1MSP',
    channels: ['mychannel'],
    active: true,
  };
  const submit = vi.fn();
  let client: WeftClient;
  let service: WeftWalletService;

  beforeEach(() => {
    client = {
      info: { name: 'Weft' },
      identity: vi.fn().mockResolvedValue(null),
      connect: vi.fn().mockResolvedValue(identity),
      disconnect: vi.fn(),
      networks: vi.fn().mockResolvedValue([network]),
      contract: vi.fn(() => ({ submit })),
      on: vi.fn(),
    } as unknown as WeftClient;
    submit.mockReset();
    TestBed.configureTestingModule({
      providers: [WeftWalletService, { provide: WEFT_CLIENT_FACTORY, useValue: () => Promise.resolve(client) }],
    });
    service = TestBed.inject(WeftWalletService);
  });

  it('connects to Weft and exposes only public identity and active network metadata', async () => {
    await service.connect();

    expect(service.status()).toBe('connected');
    expect(service.identity()?.name).toBe('User1');
    expect(service.identity()?.mspId).toBe('Org1MSP');
    expect(service.activeNetwork()?.name).toBe('Org1');
  });

  it('explains how to restore provider detection when the extension is not injected', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        WeftWalletService,
        { provide: WEFT_CLIENT_FACTORY, useValue: () => Promise.reject(new WeftNotInstalledError()) },
      ],
    });
    service = TestBed.inject(WeftWalletService);

    await service.connect();

    expect(service.status()).toBe('unavailable');
    expect(service.error()).toContain('allow Weft Wallet to access this site');
    expect(service.error()).toContain('reload this tab');
  });

  it('reports the committed result returned by Weft', async () => {
    await service.connect();
    submit.mockResolvedValue({
      transactionId: 'tx-1',
      blockNumber: '7',
      status: 'VALID',
    });

    await service.submit('CreateAsset', ['asset-1', 'blue', '12', 'User1', '125.5']);

    expect(service.transactionState()).toBe('committed');
    expect(service.lastTransaction()).toEqual({
      functionName: 'CreateAsset',
      transactionId: 'tx-1',
      blockNumber: '7',
      status: 'VALID',
    });
  });

  it('surfaces a wallet rejection without recording a successful submission', async () => {
    await service.connect();
    submit.mockRejectedValue(new WeftError(ErrorCode.UserRejected, 'User rejected the transaction.'));

    await expect(service.submit('CreateAsset', ['asset-1', 'blue', '12', 'User1', '125.5'])).rejects.toMatchObject({
      code: ErrorCode.UserRejected,
    });

    expect(service.transactionState()).toBe('rejected');
    expect(service.lastTransaction()).toBeNull();
  });
});
