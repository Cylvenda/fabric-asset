import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AssetService } from './core/graphql/asset.service';
import { NotificationService } from './core/notifications/notification.service';
import { WeftWalletService } from './core/wallet/weft-wallet.service';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        { provide: NotificationService, useValue: { current: signal(null), clear: () => undefined } },
        { provide: AssetService, useValue: { createAsset: () => of({ id: 'asset-1' }) } },
        {
          provide: WeftWalletService,
          useValue: {
            activeNetwork: signal(null),
            channel: 'mychannel',
            connect: vi.fn(),
            disconnect: vi.fn(),
            error: signal(''),
            identity: signal(null),
            initialize: vi.fn(),
            lastTransaction: signal(null),
            networks: signal([]),
            status: signal('disconnected'),
            transactionState: signal('idle'),
          },
        },
      ],
    }).compileComponents();
  });

  it('should create the application shell', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the Fabric Asset Manager brand', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('.brand-copy strong')?.textContent).toContain('FABRIC');
  });

  it('should expose only asset-focused navigation', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const actions = [...(fixture.nativeElement as HTMLElement).querySelectorAll('nav a, nav button')].map((action) => action.textContent?.trim());
    expect(actions).toEqual(['⌂ Overview', '▤ Assets', '＋ Create asset']);
    expect((fixture.nativeElement as HTMLElement).querySelector('nav button')).toBeTruthy();
  });

  it('opens the create asset form in a popup', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('nav button')?.click();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).querySelector('[role="dialog"]')).toBeTruthy();
    expect((fixture.nativeElement as HTMLElement).querySelector('#asset-form-dialog-title')?.textContent).toContain('Create asset');
  });
});
