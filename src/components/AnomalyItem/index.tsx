import React, { useState } from 'react';
import { View, Text, Input } from '@tarojs/components';
import classnames from 'classnames';
import type { AnomalyRecord, AnomalyMessage, AnomalyStatus } from '@/types/dental';
import { anomalyTypeLabels, anomalyStatusLabels } from '@/data/anomaly';
import styles from './index.module.scss';

interface AnomalyItemProps {
  record: AnomalyRecord;
  onSendMessage: (anomalyId: string, content: string) => void;
  onUpdateStatus: (anomalyId: string, status: AnomalyStatus) => void;
}

const formatAmount = (val: number): string => {
  return val.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
};

const AnomalyItem: React.FC<AnomalyItemProps> = ({ record, onSendMessage, onUpdateStatus }) => {
  const [expanded, setExpanded] = useState(false);
  const [messageText, setMessageText] = useState('');

  const handleSend = () => {
    if (!messageText.trim()) return;
    onSendMessage(record.id, messageText.trim());
    setMessageText('');
  };

  return (
    <View className={classnames(styles.card, record.status === 'resolved' && styles.resolved)}>
      <View className={styles.header} onClick={() => setExpanded(!expanded)}>
        <View className={styles.headerLeft}>
          <Text className={styles.patientName}>{record.patientName}</Text>
          <Text className={classnames(styles.typeTag, styles[record.anomalyType])}>
            {anomalyTypeLabels[record.anomalyType]}
          </Text>
          <Text className={classnames(styles.statusTag, styles[`status_${record.status}`])}>
            {anomalyStatusLabels[record.status]}
          </Text>
        </View>
        <Text className={classnames(styles.expandIcon, expanded && styles.expanded)}>›</Text>
      </View>

      <View className={styles.infoRow}>
        <Text className={styles.infoLabel}>处置单</Text>
        <Text className={styles.infoValue}>{record.treatmentOrder}</Text>
      </View>
      <View className={styles.infoRow}>
        <Text className={styles.infoLabel}>项目</Text>
        <Text className={styles.infoValue}>{record.treatmentItem}</Text>
      </View>
      <View className={styles.infoRow}>
        <Text className={styles.infoLabel}>支付方式</Text>
        <Text className={styles.infoValue}>{record.paymentMethod}</Text>
      </View>

      <View className={styles.amountRow}>
        <View className={styles.amountItem}>
          <Text className={styles.amountLabel}>应收</Text>
          <Text className={styles.amountValue}>¥{formatAmount(record.expectedAmount)}</Text>
        </View>
        <View className={styles.amountItem}>
          <Text className={styles.amountLabel}>实收</Text>
          <Text className={styles.amountValue}>¥{formatAmount(record.actualAmount)}</Text>
        </View>
        {record.discrepancy > 0 && (
          <View className={classnames(styles.amountItem, styles.discrepancyItem)}>
            <Text className={styles.amountLabel}>差额</Text>
            <Text className={styles.discrepancyValue}>¥{formatAmount(record.discrepancy)}</Text>
          </View>
        )}
      </View>

      <View className={styles.descSection}>
        <Text className={styles.descText}>{record.description}</Text>
      </View>

      {expanded && (
        <View className={styles.messageSection}>
          <View className={styles.messageDivider} />
          <Text className={styles.messageTitle}>沟通记录</Text>

          {record.messages.length > 0 ? (
            <View className={styles.messageList}>
              {record.messages.map((msg: AnomalyMessage) => (
                <View
                  key={msg.id}
                  className={classnames(
                    styles.messageBubble,
                    msg.senderRole === 'manager' ? styles.managerMsg : styles.frontDeskMsg
                  )}
                >
                  <View className={styles.messageMeta}>
                    <Text className={styles.messageSender}>{msg.sender}</Text>
                    <Text className={styles.messageTime}>{msg.time}</Text>
                  </View>
                  <Text className={styles.messageContent}>{msg.content}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text className={styles.noMessages}>暂无沟通记录</Text>
          )}

          <View className={styles.inputRow}>
            <Input
              className={styles.messageInput}
              placeholder="给前台留言..."
              value={messageText}
              onInput={(e) => setMessageText(e.detail.value)}
              confirmType="send"
              onConfirm={handleSend}
            />
            <View className={styles.sendBtn} onClick={handleSend}>
              <Text className={styles.sendBtnText}>发送</Text>
            </View>
          </View>

          {record.status !== 'resolved' && (
            <View className={styles.actionRow}>
              {record.status === 'pending' && (
                <View className={styles.actionBtnFollow} onClick={() => onUpdateStatus(record.id, 'followed_up')}>
                  <Text className={styles.actionBtnFollowText}>标记已跟进</Text>
                </View>
              )}
              <View className={styles.actionBtnResolve} onClick={() => onUpdateStatus(record.id, 'resolved')}>
                <Text className={styles.actionBtnResolveText}>标记已解决</Text>
              </View>
            </View>
          )}

          {record.status === 'resolved' && (
            <View className={styles.resolvedHint}>
              <Text className={styles.resolvedHintText}>✓ 此异常已闭环</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

export default AnomalyItem;
