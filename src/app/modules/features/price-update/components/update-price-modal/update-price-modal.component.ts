import { Component, EventEmitter, Output } from '@angular/core';
import { NzMessageService } from 'ng-zorro-antd/message';
import { forkJoin, of } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';
import { DeviceCheckService } from 'src/app/modules/features/device-check/device-check.service';
import { DevicePriceDetailService } from 'src/app/modules/features/device-price/device-price-detail.service';
import { PRICE_EDITABLE_STATUSES } from '../../price-update.column';

@Component({
  selector: 'app-update-price-modal',
  templateUrl: './update-price-modal.component.html'
})
export class UpdatePriceModalComponent {
  @Output() saved = new EventEmitter<void>();

  visible = false;
  saving = false;
  rejecting = false;
  device: any = null;
  request: any = null;
  readonly grades = ['LOAI_1', 'LOAI_2', 'LOAI_3', 'LOAI_4', 'LOAI_5'];
  /** Giá bảng theo loại, đúng ngày chốt giá của đơn. Chỉ để hiển thị, server tự tra lại khi lưu. */
  tablePrices: { [grade: string]: any } = {};
  grade = '';
  topup = 0;
  price: number | null = null;
  reason = '';
  rejectReason = '';

  constructor(private service: DeviceCheckService, private priceService: DevicePriceDetailService, private message: NzMessageService) { }

  get pending(): boolean {
    return this.request?.state === 'PENDING';
  }

  get editable(): boolean {
    return !!this.device?.finalSummary && PRICE_EDITABLE_STATUSES.includes(this.device.status) && !this.waitingForStore;
  }

  /** Máy chưa về Rentino thì giá chỉ đổi qua yêu cầu của cửa hàng, để giá trên app luôn là giá gửi VCM. */
  get waitingForStore(): boolean {
    return PRICE_EDITABLE_STATUSES.includes(this.device?.status) && this.device.status !== 'verified' && !this.pending;
  }

  get closedText(): string {
    switch (this.request?.closedReason) {
      case 'EXPIRED': return 'Yêu cầu xin giá đã quá 24 giờ nên tự đóng.';
      case 'REGRADED': return 'Máy đã chấm lại nên yêu cầu xin giá cũ tự đóng.';
      default: return 'Cửa hàng đã huỷ yêu cầu xin giá.';
    }
  }

  get previousResult(): string {
    const previous = this.request.previous;
    switch (previous.state) {
      case 'PENDING': return 'đang chờ duyệt';
      case 'REJECTED': return 'bị từ chối';
      case 'APPROVED':
      case 'EXPIRED': return `đã duyệt ${Number(previous.approvedPrice || 0).toLocaleString('vi-VN')} đ`;
      default: return 'đã đóng';
    }
  }

  get canSave(): boolean {
    return this.editable && Number(this.price) > 0 && !!this.reason.trim();
  }

  get originPrice(): number {
    return this.grade === this.device.finalSummary ? this.device.originPrice : this.tablePrices[this.grade]?.price;
  }

  onGradeChange(): void {
    const table = this.grade === this.device.finalSummary
      ? { price: this.device.price - (this.device.topup || 0), topup: this.device.topup } : this.tablePrices[this.grade];
    this.topup = table?.topup || 0;
    // Đang duyệt đơn xin giá thì giữ số tiền khách nhận đúng như cửa hàng xin
    this.price = this.pending ? this.request.requestedPrice - this.topup : table?.price || null;
  }

  private loadTablePrices(): void {
    this.tablePrices = {};
    const day = new Date(this.device.priceDate || Date.now()).setHours(0, 0, 0, 0);
    this.priceService.searchDevicePriceDetails({
      page: 1, size: 500, sortField: [{ fieldName: 'fromDate', sort: 'DESC' }],
      lsCondition: [{ operator: 'EQUAL', property: 'deviceCode', propertyType: 'string', value: this.device.deviceCode }]
    }).subscribe((res: any) => {
      for (const row of res?.data?.content || []) {
        const from = new Date(row.fromDate).setHours(0, 0, 0, 0);
        const to = row.toDate ? new Date(row.toDate).setHours(0, 0, 0, 0) : Infinity;
        if (from <= day && day <= to) { this.tablePrices[row.type] = row; }
      }
    });
  }

  /** Tải lại giao dịch để lấy giá mới nhất trước khi sửa. */
  open(transactionId: string): void {
    forkJoin([
      this.service.getByTransactionId(transactionId),
      this.service.getPriceRequest(transactionId).pipe(catchError(() => of(null)))
    ]).subscribe({
      next: ([res, requestRes]: any[]) => {
        if (res?.code !== '00' || !res.data) {
          // interceptor chỉ hiện lỗi khi code khác '00' và có message
          if (res?.code === '00' || !res?.message) { this.message.error('Không tải được giao dịch'); }
          return;
        }
        this.device = res.data;
        this.request = requestRes?.data || null;
        // Cửa hàng xin theo số tiền khách nhận, đã gồm topup
        this.price = ((this.pending ? this.request.requestedPrice : res.data.price) || 0) - (res.data.topup || 0);
        this.topup = res.data.topup || 0;
        this.grade = res.data.finalSummary;
        this.loadTablePrices();
        this.reason = this.pending ? this.request.reason : '';
        this.rejectReason = '';
        this.rejecting = false;
        this.visible = true;
      },
      error: (err: any) => {
        if (!err?.error?.message) { this.message.error('Không tải được giao dịch'); }
      }
    });
  }

  save(): void {
    if (!this.canSave || this.saving) { return; }
    this.saving = true;
    this.service.updatePrice({
      transaction: this.device.transactionId,
      price: Number(this.price),
      grade: this.grade,
      reason: this.reason.trim(),
      // Server từ chối nếu yêu cầu này vừa bị huỷ
      ...(this.pending ? { requestId: this.request.requestId } : {})
    }).pipe(finalize(() => this.saving = false)).subscribe({
      next: (res: any) => {
        if (res?.code !== '00') {
          if (!res?.message) { this.message.error('Không sửa được giá'); }
          return;
        }
        this.message.success('Đã sửa giá');
        this.visible = false;
        this.saved.emit();
      },
      error: (err: any) => {
        if (!err?.error?.message) { this.message.error('Không sửa được giá'); }
        this.reloadIfClosed(err);
      }
    });
  }

  reject(): void {
    if (!this.rejectReason.trim() || this.saving) { return; }
    this.saving = true;
    this.service.rejectPriceRequest({
      transaction: this.device.transactionId,
      reason: this.rejectReason.trim()
    }).pipe(finalize(() => this.saving = false)).subscribe({
      next: (res: any) => {
        if (res?.code !== '00') {
          if (!res?.message) { this.message.error('Không từ chối được'); }
          return;
        }
        this.message.success('Đã từ chối yêu cầu xin giá');
        this.visible = false;
        this.saved.emit();
      },
      error: (err: any) => {
        if (!err?.error?.message) { this.message.error('Không từ chối được'); }
        this.reloadIfClosed(err);
      }
    });
  }

  /** Yêu cầu đã huỷ hoặc đã xử lý ở nơi khác: tải lại để hộp hiện đúng trạng thái. */
  private reloadIfClosed(err: any): void {
    if (err?.error?.code === 'exception.message.priceRequest.notPending') { this.open(this.device.transactionId); }
  }
}
