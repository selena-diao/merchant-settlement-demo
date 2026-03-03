import React, { useEffect, useState } from 'react';
import { Typography, Button, Skeleton, Alert } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import { getTaskList } from '../../api/reconciliation';
import type { ReconciliationTask } from '../../mock/reconciliation';
import { useReconciliation } from '../../context/ReconciliationContext';
import LatestBillCard from './LatestBillCard';
import HistoryBillCard from './HistoryBillCard';
import styles from './index.module.css';

const { Title, Text } = Typography;

const ListPage: React.FC = () => {
  const { tasks, setTasks } = useReconciliation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getTaskList();
      setTasks(data);
    } catch {
      setError('账单数据加载失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const latestTask: ReconciliationTask | null = tasks.length > 0 ? tasks[0] : null;
  const historyTasks: ReconciliationTask[] = tasks.slice(1);

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.pageHeader}>
          <Title level={4} style={{ margin: 0 }}>对账中心</Title>
          <Text type="secondary" style={{ fontSize: 13 }}>
            烤鸭老板 · 北京西城旗舰店
          </Text>
        </div>

        {error && (
          <Alert
            type="error"
            message={error}
            action={
              <Button size="small" icon={<ReloadOutlined />} onClick={fetchTasks}>
                重试
              </Button>
            }
            style={{ marginBottom: 16 }}
          />
        )}

        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <Text strong style={{ fontSize: 14, color: '#595959' }}>最近账单</Text>
          </div>
          <LatestBillCard task={latestTask} loading={loading} />
        </div>

        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <Text strong style={{ fontSize: 14, color: '#595959' }}>历史账单</Text>
          </div>

          {loading ? (
            <>
              {[1, 2, 3].map(i => (
                <div key={i} className={styles.skeletonCard}>
                  <Skeleton active paragraph={{ rows: 3 }} />
                </div>
              ))}
            </>
          ) : historyTasks.length === 0 ? (
            <div className={styles.emptyHint}>
              <Text type="secondary">暂无历史账单</Text>
            </div>
          ) : (
            historyTasks.map(task => (
              <HistoryBillCard key={task.id} task={task} />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ListPage;
