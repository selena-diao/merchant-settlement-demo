import type { ReconciliationStatus, DiffType } from '../constants/reconciliation';

export interface CommissionBreakdown {
  techFee:          { amount: string; rate: string; orderCount: number };
  deliveryFee:      { amount: string; desc: string;  orderCount: number };
  refundDeduction:  { amount: string; orderCount: number };
  subsidy?:         { amount: string; desc: string };
}

export interface ReconciliationTask {
  id: string;
  periodStart: string;
  periodEnd: string;
  status: ReconciliationStatus;
  grossAmount: string;
  commissionAmount: string;
  refundAmount: string;
  netPayable: string;
  diffAmount: string;
  diffCount: number;
  disputedDiffCount: number;
  matchedCount: number;
  totalOrderCount: number;
  commissionBreakdown: CommissionBreakdown;
  paymentStatus: 'unpaid' | 'processing' | 'paid' | 'failed';
  paidAt?: string;
  paidAmount?: string;
  bankLast4?: string;
  confirmedAt?: string;
  createdAt: string;
}

export interface ReconciliationDetail {
  id: string;
  taskId: string;
  orderId: string;
  orderTime: string;
  itemName: string;
  platformAmount: string;
  merchantAmount: string;
  diffAmount: string;
  diffType: DiffType | null;
  isCrossPeriod: boolean;
  matchStatus: 'MATCHED' | 'DIFF' | 'MISSING';
  disputeStatus?: 'pending' | 'processing' | 'resolved';
}

/*
  勾稽关系说明（所有账单）：
  - commissionAmount = techFee + deliveryFee
  - techFee = grossAmount × 3%
  - netPayable = grossAmount − commissionAmount − refundAmount + subsidy?
  - task-002 diffAmount = Σ|detail.diffAmount| for diff/missing rows = 4+66.50+12+45 = 127.50
  - task-004 diffAmount = Σ|detail.diffAmount| for diff/missing rows = 16+58+17+88 = 179.00
*/
export const mockTasks: ReconciliationTask[] = [
  {
    // 4月：已确认，打款失败
    id: 'task-000',
    periodStart: '2024-04-01', periodEnd: '2024-04-30',
    status: 'confirmed',
    grossAmount: '7200.00',    // 60单 × 均120元
    commissionAmount: '360.00', // 216 + 144
    refundAmount: '240.00',
    netPayable: '6600.00',     // 7200 − 360 − 240
    diffAmount: '0.00', diffCount: 0, disputedDiffCount: 0,
    matchedCount: 60, totalOrderCount: 60,
    commissionBreakdown: {
      techFee:         { amount: '216.00', rate: '3%', orderCount: 60 },
      deliveryFee:     { amount: '144.00', desc: '按距离/时段动态计算', orderCount: 60 },
      refundDeduction: { amount: '240.00', orderCount: 2 },
    },
    paymentStatus: 'failed',
    paidAmount: '0.00',
    bankLast4: '1234',
    confirmedAt: '2024-05-01T10:00:00Z',
    createdAt: '2024-05-01T08:00:00Z',
  },
  {
    // 5月：已结算，正常到账
    id: 'task-001',
    periodStart: '2024-05-01', periodEnd: '2024-05-31',
    status: 'settled',
    grossAmount: '9600.00',    // 80单 × 均120元
    commissionAmount: '480.00', // 288 + 192
    refundAmount: '480.00',
    netPayable: '8640.00',     // 9600 − 480 − 480
    diffAmount: '0.00', diffCount: 0, disputedDiffCount: 0,
    matchedCount: 80, totalOrderCount: 80,
    commissionBreakdown: {
      techFee:         { amount: '288.00', rate: '3%', orderCount: 80 },
      deliveryFee:     { amount: '192.00', desc: '按距离/时段动态计算', orderCount: 80 },
      refundDeduction: { amount: '480.00', orderCount: 4 },
    },
    paymentStatus: 'paid',
    paidAt: '2024-06-02T14:22:00Z',
    paidAmount: '8640.00',
    bankLast4: '1234',
    confirmedAt: '2024-06-01T09:10:00Z',
    createdAt: '2024-06-01T08:00:00Z',
  },
  {
    // 6月：有差异，核心演示场景
    id: 'task-002',
    periodStart: '2024-06-01', periodEnd: '2024-06-30',
    status: 'unmatched',
    grossAmount: '7800.00',    // 65单 × 均120元
    commissionAmount: '390.00', // 234 + 156
    refundAmount: '180.00',
    netPayable: '7230.00',     // 7800 − 390 − 180
    diffAmount: '127.50',      // |−4| + |+66.50| + |−12| + |−45| = 127.50
    diffCount: 4, disputedDiffCount: 1,
    matchedCount: 61, totalOrderCount: 65,
    commissionBreakdown: {
      techFee:         { amount: '234.00', rate: '3%', orderCount: 65 },
      deliveryFee:     { amount: '156.00', desc: '按距离/时段动态计算', orderCount: 65 },
      refundDeduction: { amount: '180.00', orderCount: 5 },
    },
    paymentStatus: 'unpaid',
    bankLast4: '1234',
    createdAt: '2024-07-01T08:00:00Z',
  },
  {
    // 7月：待确认，有平台补贴
    id: 'task-003',
    periodStart: '2024-07-01', periodEnd: '2024-07-31',
    status: 'matched',
    grossAmount: '8400.00',    // 70单 × 均120元
    commissionAmount: '420.00', // 252 + 168
    refundAmount: '300.00',
    netPayable: '8080.00',     // 8400 − 420 − 300 + 400（补贴）
    diffAmount: '0.00', diffCount: 0, disputedDiffCount: 0,
    matchedCount: 70, totalOrderCount: 70,
    commissionBreakdown: {
      techFee:         { amount: '252.00', rate: '3%', orderCount: 70 },
      deliveryFee:     { amount: '168.00', desc: '按距离/时段动态计算', orderCount: 70 },
      refundDeduction: { amount: '300.00', orderCount: 6 },
      subsidy:         { amount: '400.00', desc: '平台夏日活动补贴' },
    },
    paymentStatus: 'unpaid',
    bankLast4: '1234',
    createdAt: '2024-08-01T08:00:00Z',
  },
  {
    // 8月：有差异（1笔未申诉 + 1笔申诉中），4笔差异
    id: 'task-004',
    periodStart: '2024-08-01', periodEnd: '2024-08-31',
    status: 'unmatched',
    grossAmount: '8040.00',    // 67单 × 均120元
    commissionAmount: '402.00', // 241.20 + 160.80
    refundAmount: '240.00',
    netPayable: '7398.00',     // 8040 − 402 − 240
    diffAmount: '179.00',      // |−16| + |+58| + |−17| + |−88| = 179.00
    diffCount: 4, disputedDiffCount: 1,
    matchedCount: 63, totalOrderCount: 67,
    commissionBreakdown: {
      techFee:         { amount: '241.20', rate: '3%', orderCount: 67 },
      deliveryFee:     { amount: '160.80', desc: '按距离/时段动态计算', orderCount: 67 },
      refundDeduction: { amount: '240.00', orderCount: 3 },
    },
    paymentStatus: 'unpaid',
    bankLast4: '1234',
    createdAt: '2024-09-01T08:00:00Z',
  },
  {
    // 9月：已确认，打款处理中
    id: 'task-005',
    periodStart: '2024-09-01', periodEnd: '2024-09-30',
    status: 'confirmed',
    grossAmount: '9000.00',    // 75单 × 均120元
    commissionAmount: '450.00', // 270 + 180
    refundAmount: '360.00',
    netPayable: '8190.00',     // 9000 − 450 − 360
    diffAmount: '0.00', diffCount: 0, disputedDiffCount: 0,
    matchedCount: 75, totalOrderCount: 75,
    commissionBreakdown: {
      techFee:         { amount: '270.00', rate: '3%', orderCount: 75 },
      deliveryFee:     { amount: '180.00', desc: '按距离/时段动态计算', orderCount: 75 },
      refundDeduction: { amount: '360.00', orderCount: 4 },
    },
    paymentStatus: 'processing',
    bankLast4: '1234',
    confirmedAt: '2024-10-01T10:30:00Z',
    createdAt: '2024-10-01T08:00:00Z',
  },
  {
    id: 'task-006',
    periodStart: '2024-10-01', periodEnd: '2024-10-31',
    status: 'processing',
    grossAmount: '0.00', commissionAmount: '0.00',
    refundAmount: '0.00', netPayable: '0.00',
    diffAmount: '0.00', diffCount: 0, disputedDiffCount: 0,
    matchedCount: 0, totalOrderCount: 0,
    commissionBreakdown: {
      techFee:         { amount: '0.00', rate: '3%', orderCount: 0 },
      deliveryFee:     { amount: '0.00', desc: '按距离/时段动态计算', orderCount: 0 },
      refundDeduction: { amount: '0.00', orderCount: 0 },
    },
    paymentStatus: 'unpaid',
    createdAt: '2024-11-01T08:00:00Z',
  },
  {
    id: 'task-007',
    periodStart: '2024-11-01', periodEnd: '2024-11-30',
    status: 'pending',
    grossAmount: '0.00', commissionAmount: '0.00',
    refundAmount: '0.00', netPayable: '0.00',
    diffAmount: '0.00', diffCount: 0, disputedDiffCount: 0,
    matchedCount: 0, totalOrderCount: 0,
    commissionBreakdown: {
      techFee:         { amount: '0.00', rate: '3%', orderCount: 0 },
      deliveryFee:     { amount: '0.00', desc: '按距离/时段动态计算', orderCount: 0 },
      refundDeduction: { amount: '0.00', orderCount: 0 },
    },
    paymentStatus: 'unpaid',
    createdAt: '2024-12-01T08:00:00Z',
  },
];

// 6月明细：8条样本，含4笔差异（diffAmount之和=127.50）
export const mockDetailsTask002: ReconciliationDetail[] = [
  {
    id: 'd-001', taskId: 'task-002', orderId: 'ORD202406030001',
    orderTime: '2024-06-03T11:22:00Z', itemName: '红烧肉套餐×2',
    platformAmount: '89.00', merchantAmount: '89.00',
    diffAmount: '0.00', diffType: null, isCrossPeriod: false, matchStatus: 'MATCHED',
  },
  {
    id: 'd-002', taskId: 'task-002', orderId: 'ORD202406050032',
    orderTime: '2024-06-05T18:45:00Z', itemName: '麻辣香锅（中）',
    platformAmount: '128.00', merchantAmount: '128.00',
    diffAmount: '0.00', diffType: null, isCrossPeriod: false, matchStatus: 'MATCHED',
  },
  {
    id: 'd-003', taskId: 'task-002', orderId: 'ORD202406070088',
    orderTime: '2024-06-07T12:30:00Z', itemName: '午市特惠套餐',
    platformAmount: '58.00', merchantAmount: '58.00',
    diffAmount: '0.00', diffType: null, isCrossPeriod: false, matchStatus: 'MATCHED',
  },
  {
    // 差异1：金额不一致（平台少记4元），diff = 256−260 = −4
    id: 'd-010', taskId: 'task-002', orderId: 'ORD202406080118',
    orderTime: '2024-06-08T12:10:00Z', itemName: '商务套餐A',
    platformAmount: '256.00', merchantAmount: '260.00',
    diffAmount: '-4.00', diffType: 'AMOUNT_DIFF', isCrossPeriod: false, matchStatus: 'DIFF',
  },
  {
    // 跨期退款：5月订单在6月退款，金额一致，不计入差异
    id: 'd-011', taskId: 'task-002', orderId: 'ORD202405280099',
    orderTime: '2024-05-28T19:30:00Z', itemName: '家庭套餐×3（退款）',
    platformAmount: '-180.00', merchantAmount: '-180.00',
    diffAmount: '0.00', diffType: 'REFUND_TIMING', isCrossPeriod: true, matchStatus: 'MATCHED',
  },
  {
    // 差异2：我的账单缺少此笔，diff = 66.50−0 = +66.50
    id: 'd-012', taskId: 'task-002', orderId: 'ORD202406120204',
    orderTime: '2024-06-12T13:00:00Z', itemName: '外卖订单',
    platformAmount: '66.50', merchantAmount: '0.00',
    diffAmount: '66.50', diffType: 'MISSING_IN_MERCHANT', isCrossPeriod: false, matchStatus: 'MISSING',
  },
  {
    // 差异3：金额不一致（平台少记12元），已申诉，diff = 188−200 = −12
    id: 'd-013', taskId: 'task-002', orderId: 'ORD202406150312',
    orderTime: '2024-06-15T20:15:00Z', itemName: '满减活动套餐',
    platformAmount: '188.00', merchantAmount: '200.00',
    diffAmount: '-12.00', diffType: 'AMOUNT_DIFF', isCrossPeriod: false,
    matchStatus: 'DIFF', disputeStatus: 'pending',
  },
  {
    // 差异4：平台流水缺失（最严重），diff = 0−45 = −45
    id: 'd-014', taskId: 'task-002', orderId: 'ORD202406200089',
    orderTime: '2024-06-20T09:00:00Z', itemName: '早餐套餐',
    platformAmount: '0.00', merchantAmount: '45.00',
    diffAmount: '-45.00', diffType: 'MISSING_IN_PLATFORM', isCrossPeriod: false, matchStatus: 'MISSING',
  },
];

// 8月明细：7条样本，含4笔差异（diffAmount之和=179.00）
export const mockDetailsTask004: ReconciliationDetail[] = [
  {
    id: 'e-001', taskId: 'task-004', orderId: 'ORD202408030001',
    orderTime: '2024-08-03T11:00:00Z', itemName: '红烧肉套餐',
    platformAmount: '89.00', merchantAmount: '89.00',
    diffAmount: '0.00', diffType: null, isCrossPeriod: false, matchStatus: 'MATCHED',
  },
  {
    id: 'e-002', taskId: 'task-004', orderId: 'ORD202408080044',
    orderTime: '2024-08-08T18:30:00Z', itemName: '麻辣香锅',
    platformAmount: '128.00', merchantAmount: '128.00',
    diffAmount: '0.00', diffType: null, isCrossPeriod: false, matchStatus: 'MATCHED',
  },
  {
    id: 'e-003', taskId: 'task-004', orderId: 'ORD202408120088',
    orderTime: '2024-08-12T12:00:00Z', itemName: '午市特惠套餐',
    platformAmount: '58.00', merchantAmount: '58.00',
    diffAmount: '0.00', diffType: null, isCrossPeriod: false, matchStatus: 'MATCHED',
  },
  {
    // 差异1：金额不一致，diff = 180−196 = −16
    id: 'e-010', taskId: 'task-004', orderId: 'ORD202408150118',
    orderTime: '2024-08-15T13:20:00Z', itemName: '商务套餐B',
    platformAmount: '180.00', merchantAmount: '196.00',
    diffAmount: '-16.00', diffType: 'AMOUNT_DIFF', isCrossPeriod: false, matchStatus: 'DIFF',
  },
  {
    // 差异2：我的账单缺少此笔，diff = 58−0 = +58
    id: 'e-011', taskId: 'task-004', orderId: 'ORD202408180204',
    orderTime: '2024-08-18T19:00:00Z', itemName: '外卖订单',
    platformAmount: '58.00', merchantAmount: '0.00',
    diffAmount: '58.00', diffType: 'MISSING_IN_MERCHANT', isCrossPeriod: false, matchStatus: 'MISSING',
  },
  {
    // 差异3：金额不一致，已申诉，diff = 135−152 = −17
    id: 'e-012', taskId: 'task-004', orderId: 'ORD202408210312',
    orderTime: '2024-08-21T12:30:00Z', itemName: '活动套餐',
    platformAmount: '135.00', merchantAmount: '152.00',
    diffAmount: '-17.00', diffType: 'AMOUNT_DIFF', isCrossPeriod: false,
    matchStatus: 'DIFF', disputeStatus: 'pending',
  },
  {
    // 差异4：平台流水缺失，diff = 0−88 = −88
    id: 'e-013', taskId: 'task-004', orderId: 'ORD202408250089',
    orderTime: '2024-08-25T09:30:00Z', itemName: '早餐特惠套餐',
    platformAmount: '0.00', merchantAmount: '88.00',
    diffAmount: '-88.00', diffType: 'MISSING_IN_PLATFORM', isCrossPeriod: false, matchStatus: 'MISSING',
  },
];

// 通用明细工厂：按账期生成日期和订单号
const periodDay = (periodStart: string, dayOffset: number, hour: number, minute: number): string => {
  const d = new Date(periodStart);
  d.setDate(d.getDate() + dayOffset);
  d.setUTCHours(hour, minute, 0, 0);
  return d.toISOString();
};

const periodYMD = (periodStart: string): string =>
  periodStart.replace(/-/g, '').slice(0, 8);

export const createDefaultDetails = (
  taskId: string,
  periodStart: string
): ReconciliationDetail[] => [
  {
    id: `${taskId}-d-01`, taskId,
    orderId: `ORD${periodYMD(periodStart)}03`,
    orderTime: periodDay(periodStart, 2, 11, 0),
    itemName: '红烧肉套餐',
    platformAmount: '89.00', merchantAmount: '89.00',
    diffAmount: '0.00', diffType: null, isCrossPeriod: false, matchStatus: 'MATCHED',
  },
  {
    id: `${taskId}-d-02`, taskId,
    orderId: `ORD${periodYMD(periodStart)}44`,
    orderTime: periodDay(periodStart, 7, 18, 20),
    itemName: '麻辣香锅',
    platformAmount: '128.00', merchantAmount: '128.00',
    diffAmount: '0.00', diffType: null, isCrossPeriod: false, matchStatus: 'MATCHED',
  },
  {
    id: `${taskId}-d-03`, taskId,
    orderId: `ORD${periodYMD(periodStart)}88`,
    orderTime: periodDay(periodStart, 12, 12, 30),
    itemName: '午市特惠套餐',
    platformAmount: '58.00', merchantAmount: '58.00',
    diffAmount: '0.00', diffType: null, isCrossPeriod: false, matchStatus: 'MATCHED',
  },
  {
    id: `${taskId}-d-04`, taskId,
    orderId: `ORD${periodYMD(periodStart)}12`,
    orderTime: periodDay(periodStart, 18, 19, 45),
    itemName: '家庭套餐×2',
    platformAmount: '168.00', merchantAmount: '168.00',
    diffAmount: '0.00', diffType: null, isCrossPeriod: false, matchStatus: 'MATCHED',
  },
];
