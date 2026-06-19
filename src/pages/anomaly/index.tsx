import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import classnames from 'classnames';
import { useAppStore } from '@/store/useStore';
import { anomalyData } from '@/data/anomaly';
import { storeList } from '@/data/daily';
import AnomalyItem from '@/components/AnomalyItem';
import type { AnomalyRecord } from '@/types/dental';
import styles from './index.module.scss';

const filterOptions = [
  { key: 'all', label: '全部' },
  { key: 'missing_cash', label: '现金去向不明' },
  { key: 'insurance_mismatch', label: '医保不匹配' },
  { key: 'discount_unexplained', label: '减免未说明' },
  { key: 'payment_gap', label: '支付缺口' },
];

const AnomalyPage = () => {
  const { selectedStoreId } = useAppStore();
  const [activeFilter, setActiveFilter] = useState('all');
  const [localAnomalies, setLocalAnomalies] = useState<Record<string, AnomalyRecord[]>>(anomalyData);

  const storeName = storeList.find((s) => s.storeId === selectedStoreId)?.storeName || '';

  const anomalies = useMemo(() => {
    const records = localAnomalies[selectedStoreId] || [];
    if (activeFilter === 'all') return records;
    return records.filter((r) => r.anomalyType === activeFilter);
  }, [selectedStoreId, activeFilter, localAnomalies]);

  const unresolvedCount = useMemo(() => {
    const records = localAnomalies[selectedStoreId] || [];
    return records.filter((r) => !r.resolved).length;
  }, [selectedStoreId, localAnomalies]);

  const handleSendMessage = useCallback((anomalyId: string, content: string) => {
    setLocalAnomalies((prev) => {
      const newAnomalies = { ...prev };
      const storeRecords = [...(newAnomalies[selectedStoreId] || [])];
      const idx = storeRecords.findIndex((r) => r.id === anomalyId);
      if (idx !== -1) {
        const record = { ...storeRecords[idx] };
        record.messages = [
          ...record.messages,
          {
            id: `msg_${Date.now()}`,
            content,
            sender: '李院长',
            senderRole: 'manager' as const,
            time: new Date().toLocaleString('zh-CN'),
          },
        ];
        storeRecords[idx] = record;
      }
      newAnomalies[selectedStoreId] = storeRecords;
      return newAnomalies;
    });
    console.info('[Anomaly] Message sent:', { anomalyId, content });
  }, [selectedStoreId]);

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
        {anomalies.length > 0 ? (
          anomalies.map((record) => (
            <AnomalyItem
              key={record.id}
              record={record}
              onSendMessage={handleSendMessage}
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
