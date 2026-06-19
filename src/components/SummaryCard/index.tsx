import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

interface SummaryCardProps {
  label: string;
  value: number;
  type: 'receivable' | 'received' | 'owed' | 'refund' | 'prepaid' | 'discrepancy';
}

const formatAmount = (val: number): string => {
  return val.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const SummaryCard: React.FC<SummaryCardProps> = ({ label, value, type }) => {
  const prefix = (type === 'refund' || type === 'owed') && value > 0 ? '-' : '';
  return (
    <View className={classnames(styles.card, styles[type])}>
      <Text className={styles.label}>{label}</Text>
      <Text className={styles.value}>
        {prefix}¥{formatAmount(value)}
      </Text>
    </View>
  );
};

export default SummaryCard;
