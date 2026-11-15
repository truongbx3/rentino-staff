export interface DevicePriceDetailModel {
  id?: number;
  deviceCode: string;
  type: string;
  price: number;
  topup?: number | null;
  fromDate: Date | string | null;
  toDate: Date | string | null;
}
