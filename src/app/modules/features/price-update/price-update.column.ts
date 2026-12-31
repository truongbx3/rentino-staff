import { TableColumn } from 'src/app/modules/shares/models/table-column.model';
import { accessoryOptions } from '../device-check/configs/device.check.constant';

export const priceUpdateColumns: TableColumn[] = [
  { key: 'action', title: 'Sửa giá', type: 'action', width: '100px' },
  { key: 'transactionId', title: 'Mã giao dịch', searchable: true, width: '220px', filter: { type: 'input' } },
  { key: 'deviceName', title: 'Tên thiết bị', searchable: true, width: '180px', filter: { type: 'input' } },
  { key: 'imei', title: 'Số IMEI', searchable: true, width: '160px', filter: { type: 'input' } },
  {
    key: 'finalSummary', title: 'Loại', type: 'tag', searchable: true, width: '130px',
    filter: { type: 'select', options: accessoryOptions }
  },
  {
    key: 'status', title: 'Trạng thái', type: 'tag', searchable: true, width: '200px',
    filter: { type: 'select', options: [] }
  },
  { key: 'price', title: 'Giá trả khách', type: 'number', width: '150px', isSort: true },
  { key: 'originPrice', title: 'Giá bảng', type: 'number', width: '140px' },
  { key: 'topup', title: 'Topup', type: 'number', width: '120px' },
  { key: 'updatedDate', title: 'Ngày cập nhật', type: 'date', width: '180px', isSort: true }
];

// Khớp danh sách trạng thái backend cho sửa giá (deviceInfo/update-price)
export const PRICE_EDITABLE_STATUSES = ['processing', 'cust_approve', 'checking', 'verified'];
