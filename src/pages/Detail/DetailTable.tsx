import React, { useState } from 'react';
import { Table, Tabs, Tag, Button, Typography, Badge } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { formatAmount, formatDiff } from '../../utils/amount';
import { DIFF_TYPE_CONFIG } from '../../constants/reconciliation';
import type { ReconciliationDetail } from '../../mock/reconciliation';
import type { ReconciliationStatus } from '../../constants/reconciliation';
import styles from './DetailTable.module.css';

const { Text } = Typography;

interface DetailTableProps {
  details: ReconciliationDetail[];
  taskStatus: ReconciliationStatus;
  totalOrderCount: number;
  matchedCount: number;
  onDispute: (detail: ReconciliationDetail) => void;
}

type TabKey = 'all' | 'matched' | 'diff' | 'missing';

const ROW_STYLES: Record<string, React.CSSProperties> = {
  MATCHED: {},
  AMOUNT_DIFF: { background: '#fff7e6' },
  MISSING_IN_MERCHANT: { background: '#fffbe6' },
  MISSING_IN_PLATFORM: { background: '#fff1f0' },
  REFUND_TIMING: {},
};

const getRowStyle = (detail: ReconciliationDetail): React.CSSProperties => {
  if (detail.diffType && ROW_STYLES[detail.diffType]) {
    return ROW_STYLES[detail.diffType];
  }
  return {};
};

const DetailTable: React.FC<DetailTableProps> = ({
  details,
  taskStatus,
  totalOrderCount,
  matchedCount,
  onDispute,
}) => {
  const [activeTab, setActiveTab] = useState<TabKey>('all');

  const canDispute = taskStatus === 'unmatched' || taskStatus === 'under_review';

  const allDetails = details;
  const matchedDetails = details.filter(d => d.matchStatus === 'MATCHED' && !d.isCrossPeriod);
  const diffDetails = details.filter(d => d.matchStatus === 'DIFF');
  const missingDetails = details.filter(d => d.matchStatus === 'MISSING');

  const shownAllCount = allDetails.length;
  const hiddenAllCount = Math.max(0, totalOrderCount - shownAllCount);

  const shownMatchedCount = matchedDetails.length;
  const hiddenMatchedCount = Math.max(0, matchedCount - shownMatchedCount);

  const getTabData = (): ReconciliationDetail[] => {
    switch (activeTab) {
      case 'matched': return matchedDetails;
      case 'diff': return diffDetails;
      case 'missing': return missingDetails;
      default: return allDetails;
    }
  };

  const columns: ColumnsType<ReconciliationDetail> = [
    {
      title: '订单号',
      dataIndex: 'orderId',
      width: 170,
      render: (val: string, record: ReconciliationDetail) => (
        <div className={styles.orderIdCell}>
          <Text style={{ fontFamily: 'monospace', fontSize: 12 }}>{val}</Text>
          {record.isCrossPeriod && (
            <Tag style={{ fontSize: 11, marginLeft: 4, color: '#8c8c8c', borderColor: '#d9d9d9' }}>
              跨期退款
            </Tag>
          )}
        </div>
      ),
    },
    {
      title: '下单时间',
      dataIndex: 'orderTime',
      width: 120,
      render: (val: string) => (
        <Text style={{ fontSize: 12, color: '#8c8c8c' }}>
          {new Date(val).toLocaleString('zh-CN', {
            month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit',
          })}
        </Text>
      ),
    },
    {
      title: '平台金额',
      dataIndex: 'platformAmount',
      width: 110,
      align: 'right',
      render: (val: string, record: ReconciliationDetail) => {
        if (record.diffType === 'MISSING_IN_PLATFORM') {
          return <Text type="secondary">—</Text>;
        }
        return (
          <Text style={{ fontVariantNumeric: 'tabular-nums', fontSize: 13 }}>
            {formatAmount(val)}
          </Text>
        );
      },
    },
    {
      title: '我的账单',
      dataIndex: 'merchantAmount',
      width: 120,
      align: 'right',
      render: (val: string, record: ReconciliationDetail) => {
        if (record.diffType === 'MISSING_IN_MERCHANT') {
          return <Text style={{ color: '#faad14' }}>— 未记录</Text>;
        }
        return (
          <Text style={{ fontVariantNumeric: 'tabular-nums', fontSize: 13 }}>
            {formatAmount(val)}
          </Text>
        );
      },
    },
    {
      title: '差额',
      dataIndex: 'diffAmount',
      width: 100,
      align: 'right',
      render: (val: string, record: ReconciliationDetail) => {
        if (record.diffType === 'MISSING_IN_PLATFORM') {
          return (
            <Text strong style={{ color: '#ff4d4f', fontSize: 13 }}>⚠ 异常</Text>
          );
        }
        const { text, color } = formatDiff(val);
        return (
          <Text strong style={{ color, fontVariantNumeric: 'tabular-nums', fontSize: 13 }}>
            {text}
          </Text>
        );
      },
    },
    {
      title: '备注',
      dataIndex: 'diffType',
      width: 140,
      render: (val: string | null) => {
        if (!val) return <Text type="secondary" style={{ fontSize: 12 }}>—</Text>;
        const config = DIFF_TYPE_CONFIG[val as keyof typeof DIFF_TYPE_CONFIG];
        return (
          <Text style={{ fontSize: 12, color: config.color }}>
            {config.label}
          </Text>
        );
      },
    },
    {
      title: '操作',
      width: 72,
      render: (_: unknown, record: ReconciliationDetail) => {
        if (!canDispute) return null;
        if (record.matchStatus === 'MATCHED' && !record.isCrossPeriod) return null;
        if (record.disputeStatus === 'pending') {
          return <Text type="secondary" style={{ fontSize: 12 }}>申诉中</Text>;
        }
        if (record.matchStatus === 'DIFF' || record.matchStatus === 'MISSING') {
          return (
            <Button
              size="small"
              type="link"
              style={{ padding: 0, fontSize: 13 }}
              onClick={() => onDispute(record)}
            >
              申诉
            </Button>
          );
        }
        return null;
      },
    },
  ];

  const tabItems = [
    {
      key: 'all',
      label: `全部(${totalOrderCount})`,
    },
    {
      key: 'matched',
      label: `已匹配(${matchedCount})`,
    },
    {
      key: 'diff',
      label: (
        <span>
          差异
          {diffDetails.length > 0 ? (
            <Badge count={diffDetails.length} size="small" color="#fa8c16" style={{ marginLeft: 4 }} />
          ) : (
            `(${diffDetails.length})`
          )}
        </span>
      ),
    },
    {
      key: 'missing',
      label: (
        <span>
          缺失
          {missingDetails.length > 0 ? (
            <Badge count={missingDetails.length} size="small" color="#ff4d4f" style={{ marginLeft: 4 }} />
          ) : (
            `(${missingDetails.length})`
          )}
        </span>
      ),
    },
  ];

  const showEllipsis =
    (activeTab === 'all' && hiddenAllCount > 0) ||
    (activeTab === 'matched' && hiddenMatchedCount > 0);

  const ellipsisCount = activeTab === 'all' ? hiddenAllCount : hiddenMatchedCount;

  return (
    <div className={styles.wrapper}>
      <Tabs
        activeKey={activeTab}
        onChange={k => setActiveTab(k as TabKey)}
        items={tabItems}
        size="small"
        style={{ marginBottom: 0 }}
      />
      <Table<ReconciliationDetail>
        columns={columns}
        dataSource={getTabData()}
        rowKey="id"
        size="small"
        pagination={false}
        scroll={{ x: 760 }}
        onRow={record => ({ style: getRowStyle(record) })}
        locale={{ emptyText: '本周期暂无订单数据' }}
      />
      {showEllipsis && (
        <div className={styles.ellipsisFooter}>
          <span className={styles.ellipsisDots}>· · ·</span>
          <span className={styles.ellipsisText}>
            还有 <strong>{ellipsisCount}</strong> 笔已匹配订单未展示
            {(activeTab === 'all') && (diffDetails.length + missingDetails.length) > 0 && (
              <span className={styles.ellipsisNote}>
                &nbsp;· 差异与缺失明细已全部列出，合计 {diffDetails.length + missingDetails.length} 笔
              </span>
            )}
          </span>
        </div>
      )}
    </div>
  );
};

export default DetailTable;
