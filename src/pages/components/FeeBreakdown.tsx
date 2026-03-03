import React, { useState } from 'react';
import { Modal, Button, Divider, Typography } from 'antd';
import { QuestionCircleOutlined, RightOutlined } from '@ant-design/icons';
import { formatAmount } from '../../utils/amount';
import type { ReconciliationTask } from '../../mock/reconciliation';
import styles from './FeeBreakdown.module.css';

const { Text } = Typography;

interface FeeBreakdownProps {
  task: ReconciliationTask;
  onRefundClick?: () => void;
  onSubsidyClick?: () => void;
  compact?: boolean;
}

const FeeBreakdown: React.FC<FeeBreakdownProps> = ({
  task,
  onRefundClick,
  onSubsidyClick,
  compact = false,
}) => {
  const [techModal, setTechModal] = useState(false);
  const [deliveryModal, setDeliveryModal] = useState(false);

  const { commissionBreakdown: cb } = task;

  return (
    <div className={compact ? styles.compactWrapper : styles.wrapper}>
      <div className={styles.row}>
        <span className={styles.label}>本期交易额</span>
        <span className={styles.grossAmount}>{formatAmount(task.grossAmount)}</span>
      </div>

      <div className={styles.treeRows}>
        <div className={styles.treeRow}>
          <span className={styles.treePrefix}>├─</span>
          <span className={styles.treeLabel}>技术服务费</span>
          <span className={styles.deductAmount}>-{formatAmount(cb.techFee.amount)}</span>
          <span className={styles.rateBadge}>{cb.techFee.rate}</span>
          <button className={styles.hintBtn} onClick={() => setTechModal(true)}>
            <QuestionCircleOutlined />
          </button>
        </div>

        <div className={styles.treeRow}>
          <span className={styles.treePrefix}>├─</span>
          <span className={styles.treeLabel}>配送服务费</span>
          <span className={styles.deductAmount}>-{formatAmount(cb.deliveryFee.amount)}</span>
          <span className={styles.rateBadge}>动态</span>
          <button className={styles.hintBtn} onClick={() => setDeliveryModal(true)}>
            <QuestionCircleOutlined />
          </button>
        </div>

        <div className={styles.treeRow}>
          <span className={styles.treePrefix}>{cb.subsidy ? '├─' : '└─'}</span>
          <span className={styles.treeLabel}>退款扣减</span>
          <span className={styles.deductAmount}>-{formatAmount(cb.refundDeduction.amount)}</span>
          <span className={styles.rateBadge}>{cb.refundDeduction.orderCount}笔</span>
          {onRefundClick && (
            <button className={styles.hintBtn} onClick={onRefundClick}>
              <RightOutlined />
            </button>
          )}
        </div>

        {cb.subsidy && (
          <div className={styles.treeRow}>
            <span className={styles.treePrefix}>└─</span>
            <span className={styles.treeLabel}>平台活动补贴</span>
            <span className={styles.subsidyAmount}>+{formatAmount(cb.subsidy.amount)}</span>
            <span className={styles.rateBadge}>{cb.subsidy.desc}</span>
            {onSubsidyClick && (
              <button className={styles.hintBtn} onClick={onSubsidyClick}>
                <RightOutlined />
              </button>
            )}
          </div>
        )}
      </div>

      <Divider style={{ margin: '12px 0' }} />

      <div className={styles.netRow}>
        <span className={styles.netLabel}>应结算金额</span>
        <span className={styles.netAmount}>{formatAmount(task.netPayable)}</span>
      </div>

      <Modal
        open={techModal}
        onCancel={() => setTechModal(false)}
        title="技术服务费说明"
        footer={[
          <Button key="link" type="link" onClick={() => setTechModal(false)}>
            查看费率协议
          </Button>,
          <Button key="close" type="primary" onClick={() => setTechModal(false)}>
            关闭
          </Button>,
        ]}
        width={420}
      >
        <div className={styles.modalContent}>
          <div className={styles.modalRow}>
            <Text type="secondary">费率</Text>
            <Text strong>{cb.techFee.rate}（您的合同费率）</Text>
          </div>
          <div className={styles.modalRow}>
            <Text type="secondary">计算方式</Text>
            <Text>实付订单金额 × {cb.techFee.rate}</Text>
          </div>
          <div className={styles.modalRow}>
            <Text type="secondary">本期订单</Text>
            <Text>{cb.techFee.orderCount} 笔</Text>
          </div>
          <div className={styles.modalRow}>
            <Text type="secondary">本期合计</Text>
            <Text strong style={{ color: '#fa8c16' }}>{formatAmount(cb.techFee.amount)}</Text>
          </div>
          <Divider style={{ margin: '12px 0' }} />
          <Text type="secondary" style={{ fontSize: 13 }}>
            技术服务费用于平台系统维护、订单处理、支付通道等服务。
          </Text>
        </div>
      </Modal>

      <Modal
        open={deliveryModal}
        onCancel={() => setDeliveryModal(false)}
        title="配送服务费说明"
        footer={[
          <Button key="detail" type="link" onClick={() => setDeliveryModal(false)}>
            查看全部配送费明细 →
          </Button>,
          <Button key="close" type="primary" onClick={() => setDeliveryModal(false)}>
            关闭
          </Button>,
        ]}
        width={420}
      >
        <div className={styles.modalContent}>
          <div className={styles.modalRow}>
            <Text type="secondary">计算方式</Text>
            <Text>按订单配送距离和时段动态计算</Text>
          </div>
          <div className={styles.modalRow}>
            <Text type="secondary">本期</Text>
            <Text>{cb.deliveryFee.orderCount} 笔，合计 {formatAmount(cb.deliveryFee.amount)}</Text>
          </div>
          <div className={styles.modalRow}>
            <Text type="secondary">费用性质</Text>
            <Text>配送费直接支付给骑手，平台不收取差价</Text>
          </div>
          <Divider style={{ margin: '12px 0' }} />
          <div className={styles.deliveryRuleItem}>· 高峰时段（11-13点、17-20点）：+¥0.5/单</div>
          <div className={styles.deliveryRuleItem}>· 超 3km：+¥1/km</div>
        </div>
      </Modal>
    </div>
  );
};

export default FeeBreakdown;
