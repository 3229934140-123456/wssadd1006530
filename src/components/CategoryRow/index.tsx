import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import type { CategorySummary } from '@/types/dental';
import styles from './index.module.scss';

interface CategoryRowProps {
  category: CategorySummary;
  onClick: () => void;
}

const formatAmount = (val: number): string => {
  return val.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
};

const CategoryRow: React.FC<CategoryRowProps> = ({ category, onClick }) => {
  return (
    <View className={styles.row} onClick={onClick}>
      <View className={styles.nameCell}>
        <Text className={styles.name}>{category.name}</Text>
      </View>
      <View className={styles.dataCell}>
        <Text className={styles.amount}>¥{formatAmount(category.receivable)}</Text>
      </View>
      <View className={styles.dataCell}>
        <Text className={styles.amount}>¥{formatAmount(category.received)}</Text>
      </View>
      <View className={styles.dataCell}>
        <Text className={classnames(styles.amount, category.discrepancy > 0 && styles.danger)}>
          {category.discrepancy > 0 ? `¥${formatAmount(category.discrepancy)}` : '-'}
        </Text>
      </View>
      <View className={styles.arrowCell}>
        <Text className={styles.arrow}>›</Text>
      </View>
    </View>
  );
};

export default CategoryRow;
