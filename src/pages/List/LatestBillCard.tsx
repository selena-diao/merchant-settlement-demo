import React, { useState } from 'react';
import { Button, Typography, Skeleton, Alert, Divider } from 'antd';
import {
  CheckCircleFilled,
  LoadingOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { formatAmount } from '../../utils/amount';
import StatusTag from '../components/StatusTag';
import FeeBreakdown from '../components/FeeBreakdown';
import ConfirmModal from './ConfirmModal';
import type { ReconciliationTask } from '../../mock/reconciliation';
import { useReconciliation } from '../../context/ReconciliationContext';
import styles from './LatestBillCard.module.css';

const { Text } = Typography;

interface LatestBillCardProps {
  task: ReconciliationTask | null;
  loading: boolean;
}

const getPeriodLabel = (task: ReconciliationTask): string => {
  const d = new Date(task.periodStart);
  return `${d.getFullYear()}年${d.getMonth() + 1}月账单`;
};

const LatestBillCard: React.FC<LatestBillCardProps> = ({ task, loading }) => {
  const navigate = useNavigate();
  const { updateTaskStatus } = useReconciliation();
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (loading) {
    return (
      <div className={styles.card}>
        <Skeleton active paragraph={{ rows: 6 }} />
      </div>
    );
  }

  if (!task) {
    return (
      <div className={styles.card}>
        <Text type="secondary">暂无账单数据</Text>
      </div>
    );
  }

  if (task.status === 'processing') {
    return (
      <div className={`${styles.card} ${styles.processingCard}`}>
        <div className={styles.cardHeader}>
          <span className={styles.periodTitle}>{getPeriodLabel(task)}</span>
          <StatusTag status={task.status} />
        </div>
        <div className={styles.skeletonWrapper}>
          <Skeleton active paragraph={{ rows: 4 }} />
          <div className={styles.processingHint}>
            <LoadingOutlined style={{ marginRight: 8, color: '#1677ff' }} />
            <Text type="secondary">账单生成中，请稍候</Text>
          </div>
        </div>
      </div>
    );
  }

  if (task.status === 'pending') {
    return (
      <div className={`${styles.card} ${styles.pendingCard}`}>
        <div className={styles.cardHeader}>
          <span className={styles.periodTitle}>{getPeriodLabel(task)}</span>
          <StatusTag status={task.status} />
        </div>
        <div className={styles.pendingHint}>
          <ClockCircleOutlined style={{ marginRight: 8, color: '#bfbfbf' }} />
          <Text type="secondary">账单尚未生成，系统正在归集订单数据</Text>
        </div>
      </div>
    );
  }

  const allDiffDisputed = task.diffCount > 0 && task.disputedDiffCount >= task.diffCount;

  const renderFooter = () => {
    switch (task.status) {
      case 'matched':
        return (
          <div className={styles.footer}>
            <div className={styles.matchedHint}>
              <CheckCircleFilled style={{ color: '#52c41a', marginRight: 6 }} />
              <Text style={{ color: '#52c41a' }}>账单已全部匹配，请确认收款</Text>
            </div>
            <Button
              type="primary"
              onClick={e => { e.stopPropagation(); setConfirmOpen(true); }}
            >
              确认收款
            </Button>
          </div>
        );

      case 'unmatched':
        return (
          <div className={styles.footer}>
            <Alert
              type="warning"
              showIcon
              message={`有 ${task.diffCount} 笔差异（${formatAmount(task.diffAmount)}）需处理，差异金额暂扣`}
              style={{ marginBottom: 12, fontSize: 13 }}
            />
            <div className={styles.footerActions}>
              {allDiffDisputed ? (
                <Button onClick={e => { e.stopPropagation(); navigate(`/detail/${task.id}`); }}>
                  查看申诉进度
                </Button>
              ) : (
                <Button
                  type="primary"
                  danger
                  onClick={e => { e.stopPropagation(); navigate(`/detail/${task.id}`); }}
                >
                  查看差异（{task.diffCount}笔）
                </Button>
              )}
              <Button onClick={e => { e.stopPropagation(); navigate(`/detail/${task.id}`); }}>
                暂时跳过
              </Button>
            </div>
          </div>
        );

      case 'confirmed':
        return (
          <div className={styles.footer}>
            <div className={styles.confirmedHint}>
              <CheckCircleFilled style={{ color: '#1677ff', marginRight: 6 }} />
              <Text style={{ color: '#1677ff' }}>
                已确认，款项处理中，预计 1-3 个工作日到账至尾号 {task.bankLast4}
              </Text>
            </div>
          </div>
        );

      case 'settled':
        return (
          <div className={styles.footer}>
            <div className={styles.settledHint}>
              <CheckCircleFilled style={{ color: '#52c41a', marginRight: 6 }} />
              <Text style={{ color: '#52c41a' }}>
                {formatAmount(task.paidAmount ?? task.netPayable)} 已于{' '}
                {task.paidAt ? new Date(task.paidAt).toLocaleDateString('zh-CN') : ''} 到账
              </Text>
            </div>
            <Button onClick={e => { e.stopPropagation(); }}>下载结算凭证</Button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <div
        className={styles.card}
        onClick={() => navigate(`/detail/${task.id}`)}
        role="button"
        tabIndex={0}
      >
        <div className={styles.cardHeader}>
          <span className={styles.periodTitle}>{getPeriodLabel(task)}</span>
          <StatusTag status={task.status} />
        </div>

        <FeeBreakdown
          task={task}
          onRefundClick={() => navigate(`/detail/${task.id}`)}
          onSubsidyClick={() => navigate(`/detail/${task.id}`)}
        />

        <Divider style={{ margin: '0 0 16px' }} />
        {renderFooter()}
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

export default LatestBillCard;
