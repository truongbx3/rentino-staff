import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzTableModule } from 'ng-zorro-antd/table';
import { SharesModule } from '../../shares/shares.module';
import { ReportComponent } from './report.component';

@NgModule({
  declarations: [ReportComponent],
  imports: [
    CommonModule,
    FormsModule,
    NzDatePickerModule,
    NzTableModule,
    SharesModule,
    RouterModule.forChild([{
      path: '',
      component: ReportComponent,
      data: { breadcrumb: 'Báo cáo', breadcrumbIcon: 'bi-bar-chart' }
    }])
  ]
})
export class ReportModule { }
