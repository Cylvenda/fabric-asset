import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Asset } from '../../core/graphql/asset.model';
import { AssetService } from '../../core/graphql/asset.service';
import { AssetDialogService } from '../../features/assets/asset-dialog.service';

@Component({
  imports: [DecimalPipe, RouterLink],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home implements OnInit {
  private readonly assetService = inject(AssetService);
  private readonly assetDialog = inject(AssetDialogService);

  protected readonly assets = signal<Asset[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly totalValue = computed(() => this.assets().reduce((sum, asset) => sum + asset.appraisedValue, 0));
  protected readonly owners = computed(() => new Set(this.assets().map((asset) => asset.owner)).size);
  protected readonly uniqueColors = computed(() => new Set(this.assets().map((asset) => asset.color)).size);
  protected readonly colorDistribution = computed(() => {
    const counts = new Map<string, number>();
    for (const asset of this.assets()) counts.set(asset.color, (counts.get(asset.color) ?? 0) + 1);
    return [...counts.entries()]
      .map(([color, count]) => ({ color, count, share: this.assets().length ? (count / this.assets().length) * 100 : 0 }))
      .sort((a, b) => b.count - a.count);
  });
  protected readonly ownerDistribution = computed(() => {
    const groups = new Map<string, number>();
    for (const asset of this.assets()) groups.set(asset.owner, (groups.get(asset.owner) ?? 0) + 1);
    return [...groups.entries()].map(([owner, count]) => ({ owner, count })).sort((a, b) => b.count - a.count).slice(0, 5);
  });
  protected readonly latestAssets = computed(() => this.assets().slice(-5).reverse());

  protected openCreateAsset(): void {
    this.assetDialog.openCreate();
  }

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
}
