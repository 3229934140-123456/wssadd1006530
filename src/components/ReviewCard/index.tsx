import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import type { ReviewVerdict, OwedPatient } from '@/types/dental';
import styles from './index.module.scss';

interface ReviewCardProps {
  discrepancy: number;
  owedTotal: number;
  owedPatients: OwedPatient[];
  unresolvedAnomalyCount: number;
  handoverDone: boolean;
}

const formatAmount = (val: number): string => {
  return val.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
};

const getVerdict = (props: ReviewCardProps): ReviewVerdict => {
  if (!props.handoverDone) return 'blocked';
  if (props.discrepancy > 0 || props.unresolvedAnomalyCount > 0) return 'caution';
  return 'clear';
};

const verdictConfig: Record<ReviewVerdict, { label: string; icon: string; className: string }> = {
  clear: { label: '今日可放行', icon: '✓', className: 'verdictClear' },
  caution: { label: '需关注', icon: '!', className: 'verdictCaution' },
  blocked: { label: '不可放行', icon: '✗', className: 'verdictBlocked' },
};

const ReviewCard: React.FC<ReviewCardProps> = (props) => {
  const verdict = getVerdict(props);
  const config = verdictConfig[verdict];

  return (
    <View className={styles.card}>
      <View className={styles.header}>
        <Text className={styles.title}>院长复核</Text>
        <View className={classnames(styles.verdictBadge, styles[config.className])}>
          <Text className={styles.verdictIcon}>{config.icon}</Text>
          <Text className={styles.verdictText}>{config.label}</Text>
        </View>
      </View>

      <View className={styles.checkList}>
        <View className={styles.checkItem}>
          <Text className={classnames(styles.checkIcon, props.discrepancy === 0 ? styles.pass : styles.fail)}>
            {props.discrepancy === 0 ? '✓' : '!'}
          </Text>
          <Text className={styles.checkLabel}>差额</Text>
          <Text className={classnames(styles.checkValue, props.discrepancy > 0 && styles.failValue)}>
            {props.discrepancy > 0 ? `¥${formatAmount(props.discrepancy)}` : '无'}
          </Text>
        </View>

        <View className={styles.checkItem}>
          <Text className={classnames(styles.checkIcon, props.owedTotal === 0 ? styles.pass : styles.fail)}>
            {props.owedTotal === 0 ? '✓' : '!'}
          </Text>
          <Text className={styles.checkLabel}>欠费</Text>
          <Text className={classnames(styles.checkValue, props.owedTotal > 0 && styles.failValue)}>
            {props.owedTotal > 0 ? `${props.owedPatients.length}人 ¥${formatAmount(props.owedTotal)}` : '无'}
          </Text>
        </View>

        <View className={styles.checkItem}>
          <Text className={classnames(styles.checkIcon, props.unresolvedAnomalyCount === 0 ? styles.pass : styles.fail)}>
            {props.unresolvedAnomalyCount === 0 ? '✓' : '!'}
          </Text>
          <Text className={styles.checkLabel}>未解决异常</Text>
          <Text className={classnames(styles.checkValue, props.unresolvedAnomalyCount > 0 && styles.failValue)}>
            {props.unresolvedAnomalyCount > 0 ? `${props.unresolvedAnomalyCount}条` : '无'}
          </Text>
        </View>

        <View className={styles.checkItem}>
          <Text className={classnames(styles.checkIcon, props.handoverDone ? styles.pass : styles.fail)}>
            {props.handoverDone ? '✓' : '✗'}
          </Text>
          <Text className={styles.checkLabel}>交班状态</Text>
          <Text className={classnames(styles.checkValue, !props.handoverDone && styles.failValue)}>
            {props.handoverDone ? '已交班' : '未交班'}
          </Text>
        </View>
      </View>

      {props.owedPatients.length > 0 && (
        <View className={styles.owedSection}>
          <Text className={styles.owedTitle}>欠费名单</Text>
          {props.owedPatients.map((p, idx) => (
            <View key={idx} className={styles.owedItem}>
              <Text className={styles.owedName}>{p.patientName}</Text>
              <Text className={styles.owedTreatment}>{p.treatmentItem}</Text>
              <Text className={styles.owedAmount}>¥{formatAmount(p.owedAmount)}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

export default ReviewCard;
