import { Component, EventEmitter, inject, Input, OnInit, Output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { Asset, AssetInput } from '../../../core/graphql/asset.model';
import { AssetService } from '../../../core/graphql/asset.service';
import { NotificationService } from '../../../core/notifications/notification.service';

const nonBlankValidator: ValidatorFn = (control): ValidationErrors | null =>
  typeof control.value === 'string' && control.value.trim().length > 0 ? null : { nonBlank: true };

const integerValidator: ValidatorFn = (control): ValidationErrors | null =>
  Number.isInteger(control.value) ? null : { integer: true };

@Component({
  selector: 'app-asset-form-dialog',
  imports: [ReactiveFormsModule],
  templateUrl: './asset-form.page.html',
  styleUrl: './asset-form.page.css',
})
export class AssetFormDialog implements OnInit {
  @Input() assetId: string | null = null;
  @Output() readonly saved = new EventEmitter<Asset>();
  @Output() readonly cancelled = new EventEmitter<void>();

  private readonly formBuilder = inject(FormBuilder);
  private readonly assetService = inject(AssetService);
  private readonly notifications = inject(NotificationService);

  protected readonly isEdit = signal(false);
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly submitted = signal(false);
  protected readonly loadError = signal('');
  protected readonly serverError = signal('');
  protected readonly form = this.formBuilder.nonNullable.group({
    id: ['', [Validators.required, nonBlankValidator]],
    color: ['', [Validators.required, nonBlankValidator]],
    size: [1, [Validators.required, integerValidator]],
    owner: ['', [Validators.required, nonBlankValidator]],
    appraisedValue: [0, [Validators.required, Validators.min(0)]],
  });

  ngOnInit(): void {
    const id = this.assetId;
    if (!id) return;

    this.isEdit.set(true);
    this.loading.set(true);
    this.form.controls.id.disable();
    this.assetService.getAsset(id).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: (asset) => this.form.patchValue(asset),
      error: (error: Error) => this.loadError.set(error.message),
    });
  }

  protected submit(): void {
    this.submitted.set(true);
    this.serverError.set('');
    if (this.form.invalid || this.saving() || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    const input: AssetInput = this.form.getRawValue();
    this.saving.set(true);
    const request = this.isEdit() ? this.assetService.updateAsset(input) : this.assetService.createAsset(input);
    request.subscribe({
      next: (asset) => {
        const transaction = this.assetService.lastTransaction();
        const result = transaction
          ? `${transaction.status} in block ${transaction.blockNumber} · tx ${transaction.transactionId}`
          : 'committed';
        this.notifications.success(`Asset ${asset.id} ${this.isEdit() ? 'updated' : 'created'}: ${result}.`);
        this.saved.emit(asset);
      },
      error: (error: Error) => {
        this.saving.set(false);
        this.serverError.set(error.message);
        this.notifications.error(error.message);
      },
    });
  }

  protected cancel(): void {
    this.cancelled.emit();
  }
}
