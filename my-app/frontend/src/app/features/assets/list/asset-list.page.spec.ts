import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Asset } from '../../../core/graphql/asset.model';
import { AssetService } from '../../../core/graphql/asset.service';
import { NotificationService } from '../../../core/notifications/notification.service';
import { AssetListPage } from './asset-list.page';

describe('AssetListPage', () => {
  let fixture: ComponentFixture<AssetListPage>;
  const asset: Asset = {
    id: 'asset-1',
    color: 'blue',
    size: 5,
    owner: 'Alex',
    appraisedValue: 300,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssetListPage],
      providers: [
        provideRouter([]),
        {
          provide: AssetService,
          useValue: {
            getAllAssets: () => of([asset]),
            getAsset: () => of(asset),
          },
        },
        {
          provide: NotificationService,
          useValue: { success: () => undefined, error: () => undefined },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AssetListPage);
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('opens the edit form in a dialog without leaving the asset list', async () => {
    const menuButton = fixture.nativeElement.querySelector(
      'button[aria-label="Actions for asset asset-1"]',
    ) as HTMLButtonElement;
    menuButton.click();
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.action-menu-item') as HTMLButtonElement).click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Asset Management');
    expect(
      (fixture.nativeElement.querySelector('input[formControlName="id"]') as HTMLInputElement).value,
    ).toBe(asset.id);
  });

  it('opens a confirmation dialog before deleting an asset', () => {
    const menuButton = fixture.nativeElement.querySelector(
      'button[aria-label="Actions for asset asset-1"]',
    ) as HTMLButtonElement;
    menuButton.click();
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.action-menu-delete') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alertdialog"]')?.textContent).toContain(asset.id);
  });
});
