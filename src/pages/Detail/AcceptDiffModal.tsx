import React, { useState } from 'react';
import { Modal, Button, Typography, Divider, message } from 'antd';
import { WarningFilled } from '@ant-design/icons';
import { formatAmount } from '../../utils/amount';
import { DIFF_TYPE_CONFIG } from '../../constants/reconciliation';
import type { ReconciliationTask, ReconciliationDetail } from '../../mock/reconciliation';
import styles from './AcceptDiffModal.module.css';

const { Text } = Typography;

interface AcceptDiffModalProps {
  task: ReconciliationTask;
  details: ReconciliationDetail[];
  open: boolean;
  onCancel: () => void;
  onAccepted: () => void;
}

const AcceptDiffModal: React.FC<AcceptDiffModalProps> = ({
  task,
  details,
  open,
  onCancel,
  onAccepted,
}) => {
  const [loading, setLoading] = useState(false);

  const diffDetails = details.filter(d => d.matchStatus !== 'MATCHED' || d.diffType !== null)
    .filter(d => parseFloat(d.diffAmount) !== 0 || d.matchStatus === 'MISSING');

  const hasPlatformMissing = diffDetails.some(d => d.diffType === 'MISSING_IN_PLATFORM');

  const acceptedAmount =
    parseFloat(task.netPayable) - parseFloat(task.diffAmount);

  const handleAccept = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    setLoading(false);
    message.success('已接受差异，账单将按平台数据结算');
    onAccepted();
  };

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      title={
        <span style={{ color: '#d46b08' }}>
          <WarningFilled style={{ marginRight: 8 }} />
          接受差异并结算
        </span>
      }
      width={520}
      footer={[
        <Button key="cancel" onClick={onCancel} disabled={loading}>
          取消，我要申诉
        </Button>,
        <Button key="accept" danger loading={loading} onClick={handleAccept}>
          接受，按此金额结算
        </Button>,
      ]}
      destroyOnClose
    >
      <div className={styles.content}>
        <div className={styles.summaryRow}>
          <Text>
            本期存在 <Text strong style={{ color: '#fa8c16' }}>{task.diffCount} 笔差异</Text>，
            合计 <Text strong style={{ color: '#fa8c16' }}>{formatAmount(task.diffAmount)}</Text>
          </Text>
        </div>
        <Text type="secondary" style={{ fontSize: 13 }}>接受后将按平台数据结算。</Text>

        <Divider style={{ margin: '14px 0' }} />

        <div className={styles.diffListTitle}>差异明细：</div>
        <div className={styles.diffList}>
          {diffDetails.map(d => {
            const isPlatformMissing = d.diffType === 'MISSING_IN_PLATFORM';
            return (
              <div
                key={d.id}
                className={`${styles.diffItem} ${isPlatformMissing ? styles.diffItemDanger : ''}`}
              >
                <span className={styles.diffOrderId}>{d.orderId}</span>
                <span className={styles.diffType}>
                  {d.diffType ? DIFF_TYPE_CONFIG[d.diffType].label : '差异'}
                </span>
                <span
                  className={styles.diffAmount}
                  style={{ color: isPlatformMissing ? '#ff4d4f' : '#fa8c16' }}
                >
                  {parseFloat(d.diffAmount) < 0
                    ? formatAmount(d.diffAmount)
                    : `+${formatAmount(d.diffAmount)}`}
                </span>
              </div>
            );
          })}
        </div>

        {hasPlatformMissing && (
          <div className={styles.warningBox}>
            <WarningFilled style={{ color: '#ff4d4f', marginRight: 6 }} />
            <Text style={{ fontSize: 13, color: '#ff4d4f' }}>
              注意：平台流水缺失的订单建议申诉，接受后将无法追回差额。
            </Text>
          </div>
        )}

        <Divider style={{ margin: '14px 0' }} />

        <div className={styles.netRow}>
          <Text>接受后结算金额</Text>
          <Text strong style={{ fontSize: 18, color: '#1677ff' }}>
            {formatAmount(acceptedAmount.toString())}
          </Text>
        </div>
      </div>
    </Modal>
  );
};

export default AcceptDiffModal;
