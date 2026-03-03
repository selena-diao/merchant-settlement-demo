import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Button, Typography, Alert, Skeleton, Divider, Steps, message,
} from 'antd';
import {
  ArrowLeftOutlined, CheckCircleFilled, WarningFilled,
  CloseCircleFilled,
} from '@ant-design/icons';
import { getTaskDetail, getDetailList } from '../../api/reconciliation';
import { formatAmount } from '../../utils/amount';
import type { ReconciliationTask, ReconciliationDetail } from '../../mock/reconciliation';
import { mockDetailsTask002 } from '../../mock/reconciliation';
import { useReconciliation } from '../../context/ReconciliationContext';
import StatusTag from '../components/StatusTag';
import FeeBreakdown from '../components/FeeBreakdown';
import DetailTable from './DetailTable';
import DisputeDrawer from './DisputeDrawer';
import AcceptDiffModal from './AcceptDiffModal';
import ConfirmModal from '../List/ConfirmModal';
import styles from './index.module.css';

const { Title, Text } = Typography;

const getPeriodLabel = (task: ReconciliationTask): string => {
  const d = new Date(task.periodStart);
  return `${d.getFullYear()}年${d.getMonth() + 1}月账单`;
};

const DetailPage: React.FC = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const navigate = useNavigate();
  const { tasks, updateTaskStatus, incrementDisputeCount, resetTask } = useReconciliation();
  const isDemoTask = taskId === 'task-002';

  const [task, setTask] = useState<ReconciliationTask | null>(null);
  const [details, setDetails] = useState<ReconciliationDetail[]>([]);
  const [loadingTask, setLoadingTask] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [acceptOpen, setAcceptOpen] = useState(false);
  const [disputeDetail, setDisputeDetail] = useState<ReconciliationDetail | null>(null);
  const [localDetails, setLocalDetails] = useState<ReconciliationDetail[]>([]);

  const fetchData = async () => {
    if (!taskId) return;
    setLoadingTask(true);
    setLoadingDetails(true);
    setError(null);
    try {
      const [taskData, detailData] = await Promise.all([
        getTaskDetail(taskId),
        getDetailList(taskId),
      ]);
      setTask(taskData);
      setDetails(detailData);
      setLocalDetails(detailData);
    } catch {
      setError('账单数据加载失败，请重试');
    } finally {
      setLoadingTask(false);
      setLoadingDetails(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [taskId]);

  useEffect(() => {
    if (taskId && tasks.length > 0) {
      const updated = tasks.find(t => t.id === taskId);
      if (updated) setTask(updated);
    }
  }, [tasks, taskId]);

  const handleDisputeSubmitted = (detailId: string) => {
    setLocalDetails(prev =>
      prev.map(d => d.id === detailId ? { ...d, disputeStatus: 'pending' as const } : d)
    );
    if (taskId) incrementDisputeCount(taskId);
  };

  const handleReset = () => {
    if (!taskId) return;
    resetTask(taskId);
    setLocalDetails(mockDetailsTask002.map(d => ({ ...d })));
    message.success('已重置为"有差异"初始状态，可重新演示');
  };

  if (error) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <Alert
            type="error"
            message={error}
            action={<Button onClick={fetchData}>重试</Button>}
          />
        </div>
      </div>
    );
  }

  if (loadingTask || !task) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <Skeleton active paragraph={{ rows: 8 }} />
        </div>
      </div>
    );
  }

  const hasDiff = parseFloat(task.diffAmount) > 0;

  const renderStatusArea = () => {
    switch (task.status) {
      case 'matched':
        return (
          <div className={styles.statusArea}>
            <Alert
              type="success"
              showIcon
              icon={<CheckCircleFilled />}
              message="账单已全部匹配"
              description="所有订单金额核对无误，请确认收款"
              action={
                <Button type="primary" onClick={() => setConfirmOpen(true)}>
                  确认收款 {formatAmount(task.netPayable)}
                </Button>
              }
            />
          </div>
        );

      case 'unmatched':
        return (
          <div className={styles.statusArea}>
            <div className={styles.unmatchedActions}>
              <Button
                type="primary"
                danger
                onClick={() => { }}
              >
                查看差异明细
              </Button>
              <Button onClick={() => setAcceptOpen(true)}>
                接受全部差异，按平台数据结算
              </Button>
            </div>
          </div>
        );

      case 'confirmed':
        if (task.paymentStatus === 'failed') {
          return (
            <div className={styles.statusArea}>
              <Alert
                type="error"
                showIcon
                icon={<CloseCircleFilled />}
                message="打款失败：结算账户信息有误"
                description="请更新账户信息后重新提交"
                action={
                  <div className={styles.failedActions}>
                    <Button
                      danger
                      onClick={() => message.info('账户设置功能即将上线')}
                    >
                      更新账户信息
                    </Button>
                    <Button onClick={() => message.info('正在连接客服…')}>
                      联系客服
                    </Button>
                  </div>
                }
              />
            </div>
          );
        }
        return (
          <div className={styles.statusArea}>
            <div className={styles.progressSteps}>
              <Steps
                size="small"
                current={1}
                items={[
                  {
                    title: '已确认收款',
                    description: task.confirmedAt
                      ? new Date(task.confirmedAt).toLocaleDateString('zh-CN')
                      : '',
                  },
                  {
                    title: '打款处理中',
                    description: '款项正在处理',
                  },
                  {
                    title: '已到账',
                    description: '',
                  },
                ]}
              />
              <div className={styles.bankHint}>
                预计 1-3 个工作日到账至招商银行尾号{task.bankLast4}
              </div>
              <Button
                type="link"
                style={{ paddingLeft: 0, fontSize: 13 }}
                onClick={() => message.info('正在连接客服…')}
              >
                如超时未到账，联系客服
              </Button>
            </div>
          </div>
        );

      case 'settled':
        return (
          <div className={styles.settledBanner}>
            <div className={styles.settledContent}>
              <CheckCircleFilled className={styles.settledIcon} />
              <div>
                <div className={styles.settledTitle}>款项已到账</div>
                <div className={styles.settledDesc}>
                  {formatAmount(task.paidAmount ?? task.netPayable)}已于{' '}
                  {task.paidAt
                    ? new Date(task.paidAt).toLocaleString('zh-CN', {
                        year: 'numeric', month: '2-digit', day: '2-digit',
                        hour: '2-digit', minute: '2-digit',
                      })
                    : ''}{' '}
                  打款至招商银行储蓄卡（尾号{task.bankLast4}）
                </div>
              </div>
            </div>
            <Button
              onClick={() => message.info('凭证生成中，请稍后至邮箱查收')}
            >
              下载结算凭证（PDF）
            </Button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.navBar}>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/')}
            style={{ marginLeft: -8 }}
          >
            返回
          </Button>
          <div className={styles.navCenter}>
            <Title level={5} style={{ margin: 0 }}>{getPeriodLabel(task)}</Title>
            <StatusTag status={task.status} />
          </div>
          {isDemoTask ? (
            <Button
              size="small"
              onClick={handleReset}
              className={styles.resetBtn}
            >
              重置演示
            </Button>
          ) : (
            <div style={{ width: 60 }} />
          )}
        </div>

        <div className={styles.feeCard}>
          <FeeBreakdown task={task} />
        </div>

        {hasDiff && (() => {
          const pendingCount = localDetails.filter(
            d => (d.matchStatus === 'DIFF' || d.matchStatus === 'MISSING') && d.disputeStatus === 'pending'
          ).length;
          const undisputedCount = localDetails.filter(
            d => (d.matchStatus === 'DIFF' || d.matchStatus === 'MISSING') && !d.disputeStatus
          ).length;
          const parts: string[] = [];
          if (pendingCount > 0) parts.push(`${pendingCount}笔申诉中`);
          if (undisputedCount > 0) parts.push(`${undisputedCount}笔待处理`);
          const detail = parts.length > 0 ? `：${parts.join(' · ')}` : '';
          return (
            <Alert
              type="warning"
              showIcon
              icon={<WarningFilled />}
              message={`本期有 ${task.diffCount} 笔差异${detail}，差异金额 ${task.diffAmount} 元暂扣，处理后结算`}
              style={{ marginBottom: 16, borderRadius: 8 }}
            />
          );
        })()}

        {renderStatusArea()}

        <Divider style={{ margin: '20px 0 16px' }}>
          <Text type="secondary" style={{ fontSize: 13 }}>对账明细</Text>
        </Divider>

        {loadingDetails ? (
          <div className={styles.tableLoading}>
            <Skeleton active paragraph={{ rows: 5 }} />
          </div>
        ) : (
          <DetailTable
            details={localDetails}
            taskStatus={task.status}
            totalOrderCount={task.totalOrderCount}
            matchedCount={task.matchedCount}
            onDispute={detail => setDisputeDetail(detail)}
          />
        )}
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

      <AcceptDiffModal
        task={task}
        details={localDetails}
        open={acceptOpen}
        onCancel={() => setAcceptOpen(false)}
        onAccepted={() => {
          setAcceptOpen(false);
          updateTaskStatus(task.id, 'confirmed');
        }}
      />

      <DisputeDrawer
        detail={disputeDetail}
        open={disputeDetail !== null}
        onClose={() => setDisputeDetail(null)}
        onSubmitted={handleDisputeSubmitted}
      />
    </div>
  );
};

export default DetailPage;
