import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { SharesModule } from '../../shares/shares.module';
import { PriceUpdateListComponent } from './components/list/price-update-list.component';
import { UpdatePriceModalComponent } from './components/update-price-modal/update-price-modal.component';

@NgModule({
  declarations: [PriceUpdateListComponent, UpdatePriceModalComponent],
  imports: [
    CommonModule,
    FormsModule,
    NzButtonModule,
    NzInputModule,
    NzModalModule,
    NzSelectModule,
    NzToolTipModule,
    SharesModule,
    RouterModule.forChild([{
      path: '',
      component: PriceUpdateListComponent,
      data: { breadcrumb: 'Sửa giá máy', breadcrumbIcon: 'bi-cash-coin' }
    }])
  ]
})
export class PriceUpdateModule { }
