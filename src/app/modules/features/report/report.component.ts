import { formatDate } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { NzMessageService } from 'ng-zorro-antd/message';
import { forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { LoadingService } from 'src/app/core/services/loading.service';
import { DeviceCheckService } from '../device-check/device-check.service';

@Component({
  selector: 'app-report',
  templateUrl: './report.component.html'
})
export class ReportComponent implements OnInit {
  range: Date[] = [new Date(new Date().getFullYear(), new Date().getMonth(), 1), new Date()];
  days: any[] = [];
  months: any[] = [];
  /** Ngày cuối được tính ở mỗi tháng; 31 nghĩa là trọn tháng. */
  lastDay = 31;
  readonly cards = [
    { key: 'checked', title: 'Máy đã chấm' },
    { key: 'sent1', title: 'Gửi VCM lần 1' },
    { key: 'sent2', title: 'Gửi VCM lần 2' },
    { key: 'amount1', title: 'Tiền lần 1', unit: ' đ' },
    { key: 'amount2', title: 'Tiền lần 2', unit: ' đ' },
    { key: 'difference', title: 'Chênh lệch lần 2 so với lần 1', unit: ' đ' }
  ];

  constructor(
    private service: DeviceCheckService,
    private loading: LoadingService,
    private message: NzMessageService
  ) { }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    if (this.range?.length !== 2) { return; }
    const iso = (d: Date) => formatDate(d, 'yyyy-MM-dd', 'vi-VN');
    const [from, to] = this.range;
    const year = to.getFullYear();
    const month = to.getMonth();
    const isMonthEnd = to.getDate() === new Date(year, month + 1, 0).getDate();
    this.lastDay = isMonthEnd ? 31 : to.getDate();
    this.days = [];
    this.months = [];
    this.loading.show();
    forkJoin([
      this.service.getReport(iso(from), iso(to)),
      this.service.getReport(iso(new Date(year, month - 12, 1)), iso(to))
    ])
      .pipe(finalize(() => this.loading.hide()))
      .subscribe(([res, history]: any[]) => {
        if (res?.code === '00' && history?.code === '00') {
          this.days = res.data || [];
          this.months = this.compareMonths(history.data || [], year, month);
        } else {
          this.message.error(res?.message || history?.message || 'Có lỗi xảy ra');
        }
      });
  }

  total(key: string, days = this.days): number {
    return days.reduce((sum, day) => sum + Number(day[key]), 0);
  }

  /** 13 tháng, mới nhất trước, mỗi tháng chỉ tính từ ngày 1 đến lastDay. */
  private compareMonths(history: any[], year: number, month: number): any[] {
    const months = Array.from({ length: 13 }, (_, i) => {
      const date = new Date(year, month - i, 1);
      const key = formatDate(date, 'yyyy-MM', 'vi-VN');
      const days = history.filter(d => d.day.startsWith(key) && Number(d.day.slice(8)) <= this.lastDay);
      const row: any = { date };
      this.cards.forEach(card => row[card.key] = this.total(card.key, days));
      row.rate = row.checked ? row.sent1 / row.checked : 0;
      return row;
    });
    months.forEach((row, i) => {
      const previous = months[i + 1];
      row.change = {};
      ['checked', 'sent1', 'amount1'].forEach(key => {
        row.change[key] = previous?.[key] ? row[key] / previous[key] - 1 : null;
      });
    });
    return months;
  }
}
