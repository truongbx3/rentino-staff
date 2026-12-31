import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MainLayoutComponent } from './modules/layout/main-layout/main-layout.component';
import { AuthGuard } from './core/guards/auth.guard';
import { AuthLayoutComponent } from './modules/layout/auth-layout/auth-layout.component';

const routes: Routes = [
  {
    path: 'auth',
    component: AuthLayoutComponent,
    children: [
      {
        path: 'login',
        loadChildren: () => import('./modules/auth/auth.module').then(m => m.AuthModule)
      }
    ]
  },

  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'device-check'
      },
      {
        path: 'device-check',
        loadChildren: () => import('./modules/features/device-check/device-check.module').then(m => m.DeviceCheckModule)
      },
      {
        path: 'shipment',
        loadChildren: () => import('./modules/features/shipment/shipment.module').then(m => m.ShipmentModule)
      },
      {
        path: 'device-price',
        loadChildren: () => import('./modules/features/device-price/device-price.module').then(m => m.DevicePriceModule)
      },
      {
        path: 'price-update',
        loadChildren: () => import('./modules/features/price-update/price-update.module').then(m => m.PriceUpdateModule)
      },
      {
        path: 'report',
        loadChildren: () => import('./modules/features/report/report.module').then(m => m.ReportModule)
      },
      {
        path: 'banner',
        loadChildren: () => import('./modules/features/banner/banner.module').then(m => m.BannerModule)
      }
    ]
  },

  {
    path: '**',
    redirectTo: 'auth/login'
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
