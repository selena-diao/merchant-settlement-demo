import React from 'react';
import { Tag } from 'antd';
import { TASK_STATUS_CONFIG, type ReconciliationStatus } from '../../constants/reconciliation';

interface StatusTagProps {
  status: ReconciliationStatus;
}

const StatusTag: React.FC<StatusTagProps> = ({ status }) => {
  const config = TASK_STATUS_CONFIG[status];
  return (
    <Tag
      color={config.color}
      style={{ transition: 'all 0.3s ease', fontWeight: 500, fontSize: 13 }}
    >
      {config.label}
    </Tag>
  );
};

export default StatusTag;
