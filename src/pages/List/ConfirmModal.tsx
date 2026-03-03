import React, { useState } from 'react';
import { Modal, Button, Divider, Typography, message } from 'antd';
import { BankOutlined } from '@ant-design/icons';
import { formatAmount } from '../../utils/amount';
import type { ReconciliationTask } from '../../mock/reconciliation';
import styles from './ConfirmModal.module.css';

const { Text, Title } = Typography;

interface ConfirmModalProps {
  task: ReconciliationTask;
  open: boolean;
  onCancel: () => void;
  onConfirmed: () => void;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({ task, open, onCancel, onConfirmed }) => {
  const [loading, setLoading] = useState(false);
  const cb = task.commissionBreakdown;

  const periodLabel = `${task.periodStart.slice(0, 7).replace('-', '年')}月账单`;

  const handleConfirm = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    setLoading(false);
    message.success('确认成功，款项将于 1-3 个工作日到账');
    onConfirmed();
  };

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      title="确认本期收款"
      width={480}
      footer={[
        <Button key="cancel" onClick={onCancel} disabled={loading}>
          取消
        </Button>,
        <Button key="confirm" type="primary" loading={loading} onClick={handleConfirm}>
          确认收款
        </Button>,
      ]}
      destroyOnClose
    >
      <div className={styles.content}>
        <Title level={5} style={{ margin: '0 0 12px', color: '#595959' }}>
          {periodLabel}
        </Title>
        <Divider style={{ margin: '0 0 16px' }} />

        <div className={styles.lineItem}>
          <Text type="secondary">本期交易额</Text>
          <Text>{formatAmount(task.grossAmount)}</Text>
        </div>
        <div className={styles.lineItem}>
          <Text type="secondary">技术服务费</Text>
          <Text style={{ color: '#cf1322' }}>-{formatAmount(cb.techFee.amount)}</Text>
        </div>
        <div className={styles.lineItem}>
          <Text type="secondary">配送服务费</Text>
          <Text style={{ color: '#cf1322' }}>-{formatAmount(cb.deliveryFee.amount)}</Text>
        </div>
        <div className={styles.lineItem}>
          <Text type="secondary">退款扣减</Text>
          <Text style={{ color: '#cf1322' }}>-{formatAmount(cb.refundDeduction.amount)}</Text>
        </div>
        {cb.subsidy && (
          <div className={styles.lineItem}>
            <Text type="secondary">平台活动补贴</Text>
            <Text style={{ color: '#389e0d' }}>+{formatAmount(cb.subsidy.amount)}</Text>
          </div>
        )}

        <Divider style={{ margin: '16px 0' }} />

        <div className={styles.netRow}>
          <Text strong style={{ fontSize: 15 }}>应结算金额</Text>
          <span className={styles.netAmount}>{formatAmount(task.netPayable)}</span>
        </div>

        <div className={styles.bankInfo}>
          <BankOutlined style={{ marginRight: 6, color: '#8c8c8c' }} />
          <Text type="secondary">
            打款至：招商银行储蓄卡（尾号{task.bankLast4 ?? '****'}）
          </Text>
        </div>
        <div className={styles.bankInfo}>
          <Text type="secondary" style={{ paddingLeft: 20 }}>
            预计到账：1-3 个工作日
          </Text>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmModal;
