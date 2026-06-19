import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import classnames from 'classnames';
import { useAppStore } from '@/store/useStore';
import { storeList } from '@/data/daily';
import AnomalyItem from '@/components/AnomalyItem';
import type { AnomalyStatus } from '@/types/dental';
import styles from './index.module.scss';

const filterOptions = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待处理' },
  { key: 'followed_up', label: '已跟进' },
  { key: 'resolved', label: '已解决' },
  { key: 'missing_cash', label: '现金去向不明' },
  { key: 'insurance_mismatch', label: '医保不匹配' },
  { key: 'discount_unexplained', label: '减免未说明' },
  { key: 'payment_gap', label: '支付缺口' },
];

const AnomalyPage = () => {
  const { selectedStoreId, selectedDate, getAnomalies, sendMessage, updateAnomalyStatus, getUnresolvedCount } = useAppStore();
  const [activeFilter, setActiveFilter] = useState('all');

  const storeName = storeList.find((s) => s.storeId === selectedStoreId)?.storeName || '';

  const anomalies = useAppStore((s) => s.anomalies);

  const currentAnomalies = useMemo(() => {
    const records = getAnomalies(selectedStoreId, selectedDate);
    if (activeFilter === 'all') return records;
    if (['pending', 'followed_up', 'resolved'].includes(activeFilter)) {
      return records.filter((r) => r.status === activeFilter);
    }
    return records.filter((r) => r.anomalyType === activeFilter);
  }, [selectedStoreId, selectedDate, activeFilter, anomalies]);

  const unresolvedCount = useMemo(() => {
    return getUnresolvedCount(selectedStoreId, selectedDate);
  }, [selectedStoreId, selectedDate, anomalies]);

  const handleSendMessage = useCallback((anomalyId: string, content: string) => {
    sendMessage(selectedStoreId, selectedDate, anomalyId, content);
  }, [selectedStoreId, selectedDate, sendMessage]);

  const handleUpdateStatus = useCallback((anomalyId: string, status: AnomalyStatus) => {
    updateAnomalyStatus(selectedStoreId, selectedDate, anomalyId, status);
  }, [selectedStoreId, selectedDate, updateAnomalyStatus]);

  return (
    <View className={styles.page}>
      <View className={styles.topBar}>
        <View className={styles.storeInfo}>
          <Text className={styles.storeName}>{storeName}</Text>
          <Text className={styles.dateInfo}>异常项明细</Text>
        </View>
        <View className={styles.countBadge}>
          <Text className={styles.countText}>{unresolvedCount}项待处理</Text>
        </View>
      </View>

      <ScrollView scrollX className={styles.filterRow}>
        {filterOptions.map((opt) => (
          <View
            key={opt.key}
            className={classnames(styles.filterTag, activeFilter === opt.key && styles.filterTagActive)}
            onClick={() => setActiveFilter(opt.key)}
          >
            <Text className={classnames(styles.filterTagText, activeFilter === opt.key && styles.filterTagTextActive)}>
              {opt.label}
            </Text>
          </View>
        ))}
      </ScrollView>

      <View className={styles.list}>
        {currentAnomalies.length > 0 ? (
          currentAnomalies.map((record) => (
            <AnomalyItem
              key={record.id}
              record={record}
              onSendMessage={handleSendMessage}
              onUpdateStatus={handleUpdateStatus}
            />
          ))
        ) : (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>✓</Text>
            <Text className={styles.emptyText}>当前无异常项</Text>
          </View>
        )}
      </View>
    </View>
  );
};

export default AnomalyPage;
