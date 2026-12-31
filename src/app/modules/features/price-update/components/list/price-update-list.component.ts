import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { LoadingService } from 'src/app/core/services/loading.service';
import { DeviceCheckService } from '../../../device-check/device-check.service';
import { PRICE_EDITABLE_STATUSES, priceUpdateColumns } from '../../price-update.column';
import { UpdatePriceModalComponent } from '../update-price-modal/update-price-modal.component';

@Component({
  selector: 'app-price-update-list',
  templateUrl: './price-update-list.component.html'
})
export class PriceUpdateListComponent implements OnInit, AfterViewInit {
  @ViewChild('priceModal') priceModal!: UpdatePriceModalComponent;
  columns = priceUpdateColumns;
  devices: any[] = [];
  pageIndex = 1;
  pageSize = 10;
  total = 0;
  private query: any = { lsCondition: [], sortField: [{ fieldName: 'updatedDate', sort: 'DESC' }] };

  constructor(private service: DeviceCheckService, private loading: LoadingService, private route: ActivatedRoute) { }

  ngOnInit(): void {
    this.service.getDeviceStatuses().subscribe((res: any) => {
      const filter = this.columns.find(c => c.key === 'status')?.filter;
      if (filter) {
        filter.options = (res?.data || []).map((s: any) => ({
          label: s.value,
          value: s.status,
          color: PRICE_EDITABLE_STATUSES.includes(s.status) ? 'blue' : 'default'
        }));
      }
    });
    this.load();
  }

  /** Mở thẳng đơn từ link duyệt giá trong tin Telegram. */
  ngAfterViewInit(): void {
    const transaction = this.route.snapshot.queryParamMap.get('transaction');
    if (transaction) { this.priceModal.open(transaction); }
  }

  canEdit(row: any): boolean {
    return !!row.finalSummary && PRICE_EDITABLE_STATUSES.includes(row.status);
  }

  load(): void {
    this.loading.show();
    this.service.getAllDevices({ ...this.query, page: this.pageIndex, size: this.pageSize })
      .pipe(finalize(() => this.loading.hide()))
      .subscribe({
        next: (res: any) => {
          this.devices = res?.data?.content || [];
          this.total = res?.data?.totalElements || 0;
        },
        error: () => {
          this.devices = [];
          this.total = 0;
        }
      });
  }

  onSearch(payload: any): void {
    this.query = payload;
    this.pageIndex = 1;
    this.load();
  }

  onPageIndexChange(page: number): void {
    this.pageIndex = page;
    this.load();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.pageIndex = 1;
    this.load();
  }
}
