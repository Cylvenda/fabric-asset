import { DecimalPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Asset } from '../../../core/graphql/asset.model';
import { AssetService } from '../../../core/graphql/asset.service';
import { NotificationService } from '../../../core/notifications/notification.service';
import { AssetFormDialog } from '../form/asset-form.page';

@Component({
  selector: 'app-asset-details-page',
  imports: [DecimalPipe, RouterLink, AssetFormDialog],
  templateUrl: './asset-details.page.html',
  styleUrl: './asset-details.page.css',
})
export class AssetDetailsPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly assetService = inject(AssetService);
  private readonly notifications = inject(NotificationService);

  protected readonly asset = signal<Asset | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly confirmingDelete = signal(false);
  protected readonly deleting = signal(false);
  protected readonly editing = signal(false);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error.set('No asset ID was provided.');
      this.loading.set(false);
      return;
    }
    this.assetService.getAsset(id).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: (asset) => this.asset.set(asset),
      error: (error: Error) => this.error.set(error.message),
    });
  }

  protected deleteAsset(): void {
    const asset = this.asset();
    if (!asset || this.deleting()) return;
    this.deleting.set(true);
    this.assetService.deleteAsset(asset.id).subscribe({
      next: () => {
        const transaction = this.assetService.lastTransaction();
        this.notifications.success(
          transaction
            ? `Asset ${asset.id} deleted: ${transaction.status} in block ${transaction.blockNumber} · tx ${transaction.transactionId}.`
            : `Asset ${asset.id} deleted.`,
        );
        void this.router.navigate(['/assets']);
      },
      error: (error: Error) => {
        this.deleting.set(false);
        this.confirmingDelete.set(false);
        this.notifications.error(error.message);
      },
    });
  }

  protected onAssetSaved(asset: Asset): void {
    this.asset.set(asset);
    this.editing.set(false);
  }
}
