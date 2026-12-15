import { Routes } from '@angular/router';
import { AssetDetailsPage } from './features/assets/details/asset-details.page';
import { AssetListPage } from './features/assets/list/asset-list.page';
import { Home } from './components/home/home';

export const routes: Routes = [
  { path: '', component: Home, title: 'Overview | Fabric Asset Manager' },
  { path: 'assets', component: AssetListPage, title: 'Assets | Fabric Asset Manager' },
  { path: 'assets/:id', component: AssetDetailsPage, title: 'Asset details | Fabric Asset Manager' },
  { path: '**', redirectTo: '' },
];
