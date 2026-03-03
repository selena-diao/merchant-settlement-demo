import React, { useState } from 'react';
import { Button, Typography } from 'antd';
import {
  CheckCircleFilled,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { formatAmount } from '../../utils/amount';
import StatusTag from '../components/StatusTag';
import ConfirmModal from './ConfirmModal';
import type { ReconciliationTask } from '../../mock/reconciliation';
import { useReconciliation } from '../../context/ReconciliationContext';
import styles from './HistoryBillCard.module.css';

const { Text } = Typography;

interface HistoryBillCardProps {
  task: ReconciliationTask;
}

const getPeriodLabel = (task: ReconciliationTask): string => {
  const d = new Date(task.periodStart);
  return `${d.getFullYear()}年${d.getMonth() + 1}月`;
};

const HistoryBillCard: React.FC<HistoryBillCardProps> = ({ task }) => {
  const navigate = useNavigate();
  const { updateTaskStatus } = useReconciliation();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const hasDiff = parseFloat(task.diffAmount) > 0;

  const handleCardClick = () => {
    if (task.status !== 'pending' && task.status !== 'processing') {
      navigate(`/detail/${task.id}`);
    }
  };

  const renderAction = () => {
    switch (task.status) {
      case 'matched':
        return (
          <Button
            type="primary"
            size="small"
            onClick={e => { e.stopPropagation(); setConfirmOpen(true); }}
            style={{ background: '#52c41a', borderColor: '#52c41a' }}
          >
            确认收款
          </Button>
        );
      case 'unmatched': {
        const allDisputed = task.diffCount > 0 && task.disputedDiffCount >= task.diffCount;
        return allDisputed ? (
          <Button
            size="small"
            onClick={e => { e.stopPropagation(); navigate(`/detail/${task.id}`); }}
          >
            查看申诉进度
          </Button>
        ) : (
          <Button
            size="small"
            danger
            onClick={e => { e.stopPropagation(); navigate(`/detail/${task.id}`); }}
          >
            查看差异（{task.diffCount}笔）
          </Button>
        );
      }
      case 'confirmed':
        return (
          <div className={styles.actionGroup}>
            <Button
              size="small"
              onClick={e => { e.stopPropagation(); navigate(`/detail/${task.id}`); }}
            >
              查看详情
            </Button>
            <Text type="secondary" style={{ fontSize: 12 }}>预计到账 1-3 工作日</Text>
          </div>
        );
      case 'settled':
        return (
          <div className={styles.actionGroup}>
            <Button
              size="small"
              onClick={e => { e.stopPropagation(); navigate(`/detail/${task.id}`); }}
            >
              查看凭证
            </Button>
            <span className={styles.settledText}>
              <CheckCircleFilled style={{ color: '#52c41a', marginRight: 4 }} />
              已于 {task.paidAt ? new Date(task.paidAt).toLocaleDateString('zh-CN') : ''} 到账
            </span>
          </div>
        );
      case 'processing':
        return <Text type="secondary" style={{ fontSize: 12 }}>对账生成中…</Text>;
      case 'pending':
        return <Text type="secondary" style={{ fontSize: 12 }}>账单未生成</Text>;
      default:
        return null;
    }
  };

  const isClickable = task.status !== 'pending' && task.status !== 'processing';

  return (
    <>
      <div
        className={`${styles.card} ${isClickable ? styles.clickable : ''}`}
        onClick={handleCardClick}
        role={isClickable ? 'button' : undefined}
        tabIndex={isClickable ? 0 : undefined}
      >
        <div className={styles.cardHeader}>
          <span className={styles.periodTitle}>{getPeriodLabel(task)}</span>
          <StatusTag status={task.status} />
        </div>

        {task.status !== 'pending' && task.status !== 'processing' && (
          <div className={styles.stats}>
            <div className={styles.statItem}>
              <Text type="secondary" style={{ fontSize: 12 }}>交易</Text>
              <Text strong style={{ fontSize: 13 }}>{formatAmount(task.grossAmount)}</Text>
            </div>
            <div className={styles.statDivider} />
            <div className={styles.statItem}>
              <Text type="secondary" style={{ fontSize: 12 }}>扣费</Text>
              <Text strong style={{ fontSize: 13 }}>{formatAmount(task.commissionAmount)}</Text>
            </div>
            <div className={styles.statDivider} />
            <div className={styles.statItem}>
              <Text type="secondary" style={{ fontSize: 12 }}>退款</Text>
              <Text strong style={{ fontSize: 13 }}>{formatAmount(task.refundAmount)}</Text>
            </div>
          </div>
        )}

        {task.status !== 'pending' && task.status !== 'processing' && (
          <div className={styles.netRow}>
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>应结算 </Text>
              <Text strong style={{ fontSize: 14, color: '#1677ff' }}>
                {formatAmount(task.netPayable)}
              </Text>
            </div>
            {hasDiff && (
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>差异 </Text>
                <Text strong style={{ fontSize: 13, color: '#fa8c16' }}>
                  {formatAmount(task.diffAmount)}
                </Text>
              </div>
            )}
          </div>
        )}

        <div className={styles.cardFooter}>
          {renderAction()}
        </div>
      </div>

      <ConfirmModal
        task={task}
        open={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onConfirmed={() => {
          setConfirmOpen(false);
          updateTaskStatus(task.id, 'confirmed');
        }}
      />
    </>
  );
};

export default HistoryBillCard;
