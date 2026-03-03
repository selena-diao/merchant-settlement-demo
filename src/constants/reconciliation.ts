export const TASK_STATUS_CONFIG = {
  pending:    { label: '待生成',  color: 'default',    desc: '系统正在归集订单数据' },
  processing: { label: '对账中',  color: 'processing', desc: '系统正在自动比对，请稍候' },
  matched:    { label: '待确认',  color: 'success',    desc: '账单已全部匹配，请确认收款' },
  unmatched:  { label: '有差异',  color: 'warning',    desc: '存在差异账目，请核查后确认' },
  confirmed:  { label: '待打款',  color: 'processing', desc: '已确认，款项处理中' },
  settled:    { label: '已结算',  color: 'success',    desc: '款项已打入您的账户' },
} as const;

export const DIFF_TYPE_CONFIG = {
  AMOUNT_DIFF:         { label: '金额不一致',      color: '#fa8c16' },
  MISSING_IN_MERCHANT: { label: '我的账单缺少此笔', color: '#faad14' },
  MISSING_IN_PLATFORM: { label: '平台流水缺失',    color: '#ff4d4f' },
  REFUND_TIMING:       { label: '跨期退款',        color: '#8c8c8c' },
} as const;

export type ReconciliationStatus = keyof typeof TASK_STATUS_CONFIG;
export type DiffType = keyof typeof DIFF_TYPE_CONFIG;
