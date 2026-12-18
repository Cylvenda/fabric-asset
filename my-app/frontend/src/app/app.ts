import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Asset } from './core/graphql/asset.model';
import { NotificationService } from './core/notifications/notification.service';
import { WeftWalletService } from './core/wallet/weft-wallet.service';
import { AssetDialogService } from './features/assets/asset-dialog.service';
import { AssetFormDialog } from './features/assets/form/asset-form.page';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet, AssetFormDialog],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly router = inject(Router);
  private readonly notifications = inject(NotificationService);
  protected readonly wallet = inject(WeftWalletService);
  private readonly assetDialog = inject(AssetDialogService);

  protected readonly menuOpen = signal(false);
  protected readonly notification = this.notifications.current;
  protected readonly createAssetOpen = this.assetDialog.createOpen;
  protected readonly pageTitle = signal('Overview');

  constructor() {
    void this.wallet.initialize();
    this.router.events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd)).subscribe((event) => {
      const path = event.urlAfterRedirects;
      this.pageTitle.set(
        path.startsWith('/assets/') ? 'Asset details'
          : path.startsWith('/assets') ? 'Assets'
            : 'Overview',
      );
    });
  }

  protected dismissNotification(): void {
    this.notifications.clear();
  }

  protected connectWallet(): void {
    void this.wallet.connect();
  }

  protected disconnectWallet(): void {
    void this.wallet.disconnect();
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected openCreateAsset(): void {
    this.menuOpen.set(false);
    this.assetDialog.openCreate();
  }

  protected closeCreateAsset(): void {
    this.assetDialog.closeCreate();
  }

  protected onAssetCreated(asset: Asset): void {
    this.closeCreateAsset();
    void this.router.navigate(['/assets', asset.id]);
  }
}
