import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Asset } from '../../../core/graphql/asset.model';
import { AssetService } from '../../../core/graphql/asset.service';
import { NotificationService } from '../../../core/notifications/notification.service';
import { AssetDialogService } from '../asset-dialog.service';
import { AssetFormDialog } from '../form/asset-form.page';

type SortKey = 'id' | 'appraisedValue' | 'size';

@Component({
  selector: 'app-asset-list-page',
  imports: [DecimalPipe, RouterLink, AssetFormDialog],
  templateUrl: './asset-list.page.html',
  styleUrl: './asset-list.page.css',
})
export class AssetListPage implements OnInit {
  private readonly assetService = inject(AssetService);
  private readonly notifications = inject(NotificationService);
  private readonly assetDialog = inject(AssetDialogService);

  protected readonly assets = signal<Asset[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly search = signal('');
  protected readonly colorFilter = signal('');
  protected readonly sortKey = signal<SortKey>('id');
  protected readonly sortAscending = signal(true);
  protected readonly page = signal(1);
  protected readonly pageSize = 8;
  protected readonly Math = Math;
  protected readonly pendingDelete = signal<Asset | null>(null);
  protected readonly deleting = signal(false);
  protected readonly editingAsset = signal<Asset | null>(null);
  protected readonly openActionMenuId = signal<string | null>(null);

  protected readonly colors = computed(() => [...new Set(this.assets().map((asset) => asset.color))].sort());
  protected readonly filteredAssets = computed(() => {
    const term = this.search().trim().toLowerCase();
    return this.assets()
      .filter((asset) => (!term || asset.id.toLowerCase().includes(term) || asset.owner.toLowerCase().includes(term)))
      .filter((asset) => !this.colorFilter() || asset.color === this.colorFilter())
      .sort((a, b) => {
        const key = this.sortKey();
        const comparison = typeof a[key] === 'number'
          ? Number(a[key]) - Number(b[key])
          : String(a[key]).localeCompare(String(b[key]), undefined, { numeric: true, sensitivity: 'base' });
        return this.sortAscending() ? comparison : -comparison;
      });
  });
  protected readonly pageCount = computed(() => Math.max(1, Math.ceil(this.filteredAssets().length / this.pageSize)));
  protected readonly visibleAssets = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredAssets().slice(start, start + this.pageSize);
  });
  protected readonly totalValue = computed(() => this.assets().reduce((sum, asset) => sum + asset.appraisedValue, 0));
  protected readonly ownerCount = computed(() => new Set(this.assets().map((asset) => asset.owner)).size);

  ngOnInit(): void {
    this.loadAssets();
  }

  protected loadAssets(): void {
    this.loading.set(true);
    this.error.set('');
    this.assetService.getAllAssets().pipe(finalize(() => this.loading.set(false))).subscribe({
      next: (assets) => this.assets.set(assets),
      error: (error: Error) => this.error.set(error.message),
    });
  }

  protected updateSearch(value: string): void {
    this.search.set(value);
    this.page.set(1);
  }

  protected updateColor(value: string): void {
    this.colorFilter.set(value);
    this.page.set(1);
  }

  protected sort(key: SortKey): void {
    if (this.sortKey() === key) this.sortAscending.update((ascending) => !ascending);
    else {
      this.sortKey.set(key);
      this.sortAscending.set(true);
    }
  }

  protected changePage(offset: number): void {
    this.page.update((current) => Math.min(this.pageCount(), Math.max(1, current + offset)));
  }

  protected openCreateAsset(): void {
    this.assetDialog.openCreate();
  }

  protected toggleActionMenu(assetId: string, event: MouseEvent): void {
    event.stopPropagation();
    this.openActionMenuId.update((openId) => openId === assetId ? null : assetId);
  }

  protected closeActionMenu(): void {
    this.openActionMenuId.set(null);
  }

  protected confirmDelete(asset: Asset): void {
    this.closeActionMenu();
    this.pendingDelete.set(asset);
  }

  protected editAsset(asset: Asset): void {
    this.closeActionMenu();
    this.editingAsset.set(asset);
  }

  protected onAssetSaved(): void {
    this.editingAsset.set(null);
    this.loadAssets();
  }

  protected deleteAsset(): void {
    const asset = this.pendingDelete();
    if (!asset || this.deleting()) return;
    this.deleting.set(true);
    this.assetService.deleteAsset(asset.id).subscribe({
      next: () => {
        this.pendingDelete.set(null);
        this.deleting.set(false);
        const transaction = this.assetService.lastTransaction();
        this.notifications.success(
          transaction
            ? `Asset ${asset.id} deleted: ${transaction.status} in block ${transaction.blockNumber} · tx ${transaction.transactionId}.`
            : `Asset ${asset.id} deleted.`,
        );
        this.loadAssets();
      },
      error: (error: Error) => {
        this.pendingDelete.set(null);
        this.deleting.set(false);
        this.notifications.error(error.message);
      },
    });
  }
}
