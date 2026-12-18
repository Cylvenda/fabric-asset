import { computed, inject, Injectable, InjectionToken, signal } from '@angular/core';
import {
  ErrorCode,
  getWeft,
  WeftError,
  WeftNotInstalledError,
  type IdentitySummary,
  type NetworkSummary,
  type SubmitResult,
  type WeftClient,
} from '@weftwallet/sdk';
import { environment } from '../../../environments/environment';

export type WalletStatus = 'checking' | 'unavailable' | 'disconnected' | 'connecting' | 'connected' | 'error';
export type TransactionState = 'idle' | 'awaiting-confirmation' | 'committed' | 'rejected' | 'failed';

export interface LastTransaction {
  functionName: string;
  transactionId: string;
  blockNumber: string;
  status: string;
}

export const WEFT_CLIENT_FACTORY = new InjectionToken<() => Promise<WeftClient>>('WEFT_CLIENT_FACTORY', {
  providedIn: 'root',
  factory: () => getWeft,
});

@Injectable({ providedIn: 'root' })
export class WeftWalletService {
  private readonly createClient = inject(WEFT_CLIENT_FACTORY);
  readonly status = signal<WalletStatus>('checking');
  readonly identity = signal<IdentitySummary | null>(null);
  readonly networks = signal<NetworkSummary[]>([]);
  readonly error = signal('');
  readonly transactionState = signal<TransactionState>('idle');
  readonly pendingFunction = signal('');
  readonly lastTransaction = signal<LastTransaction | null>(null);
  readonly activeNetwork = computed(() => this.networks().find((network) => network.active) ?? null);
  readonly walletName = signal('Fabric-Weft');
  readonly channel = environment.fabric.channel;
  readonly chaincode = environment.fabric.chaincode;

  private client: WeftClient | null = null;
  private clientPromise: Promise<WeftClient> | null = null;

  async initialize(): Promise<void> {
    try {
      const client = await this.getClient();
      const identity = await client.identity();
      if (identity) await this.setConnectedIdentity(client, identity);
      else this.status.set('disconnected');
    } catch (error) {
      this.setConnectionError(error);
    }
  }

  async connect(): Promise<void> {
    this.status.set('connecting');
    this.error.set('');
    try {
      const client = await this.getClient();
      const identity = await client.connect();
      await this.setConnectedIdentity(client, identity);
    } catch (error) {
      this.setConnectionError(error);
    }
  }

  async disconnect(): Promise<void> {
    this.error.set('');
    try {
      const client = await this.getClient();
      await client.disconnect();
      this.clearIdentity();
    } catch (error) {
      this.error.set(this.errorMessage(error));
      this.status.set('error');
    }
  }

  async submit(functionName: string, args: string[]): Promise<SubmitResult> {
    this.lastTransaction.set(null);
    this.pendingFunction.set(functionName);
    this.transactionState.set('awaiting-confirmation');
    this.error.set('');
    try {
      const result = await this.contract().submit(functionName, ...args);
      this.lastTransaction.set({
        functionName,
        transactionId: result.transactionId,
        blockNumber: result.blockNumber,
        status: result.status,
      });
      this.transactionState.set('committed');
      return result;
    } catch (error) {
      this.transactionState.set(this.isUserRejection(error) ? 'rejected' : 'failed');
      this.error.set(this.errorMessage(error));
      throw error;
    } finally {
      this.pendingFunction.set('');
    }
  }

  contract() {
    const client = this.requireConnectedClient();
    const network = this.activeNetwork();
    if (!network || !network.channels.includes(this.channel)) {
      throw new Error(`The active Weft network is not configured for channel "${this.channel}".`);
    }
    return client.contract({ channel: this.channel, chaincode: this.chaincode });
  }

  private async getClient(): Promise<WeftClient> {
    if (this.client) return this.client;
    if (!this.clientPromise) {
      this.clientPromise = this.createClient().then((client) => {
        this.client = client;
        this.walletName.set(client.info?.name ?? 'Fabric-Weft');
        client.on('identityChanged', (identity) => {
          if (!identity) {
            this.clearIdentity();
            return;
          }
          void this.setConnectedIdentity(client, identity).catch((error: unknown) => this.setConnectionError(error));
        });
        client.on('disconnect', () => this.clearIdentity());
        client.on('networkChanged', () => {
          void this.refreshNetworks(client).catch((error: unknown) => {
            this.error.set(this.errorMessage(error));
          });
        });
        return client;
      }).finally(() => {
        this.clientPromise = null;
      });
    }
    return this.clientPromise;
  }

  private requireConnectedClient(): WeftClient {
    if (this.status() !== 'connected' || !this.client || !this.identity()) {
      throw new Error('Connect Fabric-Weft before using the asset ledger.');
    }
    return this.client;
  }

  private async setConnectedIdentity(client: WeftClient, identity: IdentitySummary): Promise<void> {
    this.identity.set(identity);
    this.status.set('connected');
    this.error.set('');
    await this.refreshNetworks(client);
  }

  private async refreshNetworks(client: WeftClient): Promise<void> {
    this.networks.set(await client.networks());
  }

  private clearIdentity(): void {
    this.identity.set(null);
    this.networks.set([]);
    this.lastTransaction.set(null);
    this.status.set('disconnected');
    this.error.set('');
    this.transactionState.set('idle');
    this.pendingFunction.set('');
  }

  private setConnectionError(error: unknown): void {
    if (error instanceof WeftNotInstalledError) {
      this.error.set(
        'Weft was not detected. In Chrome, allow Weft Wallet to access this site, then reload this tab. The app must use localhost, 127.0.0.1, or HTTPS.',
      );
      this.status.set('unavailable');
    } else {
      this.error.set(this.errorMessage(error));
      if (this.client && !this.identity()) this.status.set('disconnected');
      else this.status.set('error');
    }
  }

  private isUserRejection(error: unknown): boolean {
    return error instanceof WeftError && error.code === ErrorCode.UserRejected;
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}
