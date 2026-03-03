import React, { useState } from 'react';
import { Drawer, Button, Input, Upload, Alert, Typography, Divider, message } from 'antd';
import { UploadOutlined, WarningFilled } from '@ant-design/icons';
import { formatAmount } from '../../utils/amount';
import { DIFF_TYPE_CONFIG } from '../../constants/reconciliation';
import type { ReconciliationDetail } from '../../mock/reconciliation';
import { submitDispute } from '../../api/reconciliation';
import styles from './DisputeDrawer.module.css';

const { Text, Title } = Typography;
const { TextArea } = Input;

const QUICK_REASONS = ['活动折扣计算有误', '佣金费率有误', '订单金额有误', '其他'];

interface DisputeDrawerProps {
  detail: ReconciliationDetail | null;
  open: boolean;
  onClose: () => void;
  onSubmitted: (detailId: string) => void;
}

const DisputeDrawer: React.FC<DisputeDrawerProps> = ({ detail, open, onClose, onSubmitted }) => {
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  if (!detail) return null;

  const isMissingInPlatform = detail.diffType === 'MISSING_IN_PLATFORM';
  const diffNum = parseFloat(detail.diffAmount);
  const diffLabel = diffNum < 0
    ? `平台少记了 ${formatAmount(Math.abs(diffNum).toString())}`
    : diffNum > 0
    ? `商家少记了 ${formatAmount(detail.diffAmount)}`
    : '金额一致';

  const handleSubmit = async () => {
    if (!reason.trim()) {
      message.warning('请填写申诉原因');
      return;
    }
    setLoading(true);
    try {
      await submitDispute(detail.id, reason);
      message.success('申诉已提交，平台将在 3 个工作日内处理');
      onSubmitted(detail.id);
      onClose();
      setReason('');
    } catch {
      message.error('提交失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const orderDateTime = new Date(detail.orderTime).toLocaleString('zh-CN', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  });

  const diffTypeLabel = detail.diffType ? DIFF_TYPE_CONFIG[detail.diffType].label : '';

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={`提交申诉 · ${detail.orderId}`}
      width={480}
      footer={
        <div className={styles.drawerFooter}>
          <Button onClick={onClose} disabled={loading}>取消</Button>
          <Button type="primary" loading={loading} onClick={handleSubmit}>
            提交申诉
          </Button>
        </div>
      }
      destroyOnClose
    >
      {isMissingInPlatform && (
        <Alert
          type="error"
          icon={<WarningFilled />}
          showIcon
          message="此笔订单在平台流水中缺失，可能影响您的结算金额。建议您提供完整凭证，平台将优先处理。"
          style={{ marginBottom: 16, fontSize: 13 }}
        />
      )}

      <div className={styles.compareCards}>
        <div className={styles.compareCard}>
          <Title level={5} style={{ margin: '0 0 8px', fontSize: 13, color: '#8c8c8c' }}>
            平台记录
          </Title>
          <div className={styles.compareItem}>{detail.itemName}</div>
          <div className={`${styles.compareAmount} ${isMissingInPlatform ? styles.missingAmount : ''}`}>
            {detail.platformAmount === '0.00' ? '—' : formatAmount(detail.platformAmount)}
          </div>
          <div className={styles.compareTime}>{orderDateTime}</div>
        </div>
        <div className={styles.compareCard}>
          <Title level={5} style={{ margin: '0 0 8px', fontSize: 13, color: '#8c8c8c' }}>
            我的记录
          </Title>
          <div className={styles.compareItem}>{detail.itemName}</div>
          <div
            className={styles.compareAmount}
            style={{
              color:
                detail.merchantAmount !== detail.platformAmount
                  ? '#fa8c16'
                  : undefined,
            }}
          >
            {detail.merchantAmount === '0.00' ? '— 未记录' : formatAmount(detail.merchantAmount)}
          </div>
          <div className={styles.compareTime}>{orderDateTime}</div>
        </div>
      </div>

      {diffTypeLabel && (
        <div className={styles.diffSummary}>
          <Text type="secondary">差异类型：</Text>
          <Text style={{ color: detail.diffType ? DIFF_TYPE_CONFIG[detail.diffType].color : undefined }}>
            {diffTypeLabel}
          </Text>
          <Divider type="vertical" />
          <Text type="secondary">差额：</Text>
          <Text strong>{diffLabel}</Text>
        </div>
      )}

      <Divider style={{ margin: '16px 0' }} />

      <div className={styles.sectionTitle}>申诉原因 <span className={styles.required}>*</span></div>
      <div className={styles.quickReasons}>
        {QUICK_REASONS.map(r => (
          <button
            key={r}
            className={`${styles.reasonBtn} ${reason === r ? styles.reasonBtnActive : ''}`}
            onClick={() => setReason(r)}
          >
            {r}
          </button>
        ))}
      </div>
      <TextArea
        value={reason}
        onChange={e => setReason(e.target.value)}
        placeholder="请描述差异原因，如有截图/凭证请一并上传"
        maxLength={200}
        showCount
        rows={4}
        style={{ marginTop: 10 }}
      />

      <Divider style={{ margin: '16px 0' }} />

      <div className={styles.sectionTitle}>上传凭证 <span className={styles.optional}>（选填，最多3个）</span></div>
      <Upload maxCount={3} accept="image/*,.pdf" listType="picture-card">
        <div>
          <UploadOutlined />
          <div style={{ marginTop: 4, fontSize: 12 }}>上传文件</div>
        </div>
      </Upload>
    </Drawer>
  );
};

export default DisputeDrawer;
