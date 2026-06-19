import React, { useState, useMemo } from 'react';
import { View, Text, Picker } from '@tarojs/components';
import dayjs from 'dayjs';
import classnames from 'classnames';
import { useAppStore } from '@/store/useStore';
import { storeList } from '@/data/daily';
import type { ReviewRecord, ReviewStatus } from '@/types/dental';
import styles from './index.module.scss';

const reviewStatusLabels: Record<string, string> = {
  pending: '待复核',
  approved: '已通过',
  rejected: '已退回',
};

const verdictLabels: Record<string, string> = {
  clear: '可放行',
  caution: '需关注',
  blocked: '不可放行',
};

const tabs = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待复核' },
  { key: 'approved', label: '已通过' },
  { key: 'rejected', label: '已退回' },
];

const HistoryPage = () => {
  const { selectedDate, setSelectedDate, getReviewHistory } = useAppStore();
  const reviewRecordsState = useAppStore((s) => s.reviewRecords);
  const anomaliesState = useAppStore((s) => s.anomalies);
  const handoverRecordsState = useAppStore((s) => s.handoverRecords);

  const [activeTab, setActiveTab] = useState<string>('all');
  const [storeIndex, setStoreIndex] = useState(0);

  const allRecords = useMemo(() => {
    const result: ReviewRecord[] = [];
    Object.values(reviewRecordsState).forEach((list) => {
      result.push(...list);
    });
    return result.sort((a, b) => {
      const at = a.reviewedAt || `9999-${a.date}`;
      const bt = b.reviewedAt || `9999-${b.date}`;
      return bt.localeCompare(at);
    });
  }, [reviewRecordsState, anomaliesState, handoverRecordsState]);

  const filteredRecords = useMemo(() => {
    let records = allRecords.filter((r) => r.date === selectedDate);

    if (storeIndex > 0) {
      const storeId = storeList[storeIndex - 1].storeId;
      records = records.filter((r) => r.storeId === storeId);
    }

    if (activeTab !== 'all') {
      records = records.filter((r) => r.status === activeTab);
    }

    return records;
  }, [allRecords, selectedDate, activeTab, storeIndex]);

  const groupedByDate = useMemo(() => {
    const groups: Record<string, ReviewRecord[]> = {};
    filteredRecords.forEach((r) => {
      if (!groups[r.date]) groups[r.date] = [];
      groups[r.date].push(r);
    });
    return groups;
  }, [filteredRecords]);

  const onStoreChange = (e) => {
    setStoreIndex(e.detail.value);
  };

  const onDateChange = (e) => {
    setSelectedDate(e.detail.value);
  };

  const storeRange = ['全部门店', ...storeList.map((s) => s.storeName)];

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>复核历史</Text>
        <Text className={styles.headerSubtitle}>按日期和门店查看所有复核记录</Text>
        <View className={styles.filterBar}>
          <Picker mode="date" value={selectedDate} onChange={onDateChange}>
            <View className={styles.filterItem}>
              <Text className={styles.filterLabel}>日期</Text>
              <Text className={styles.filterValue}>{dayjs(selectedDate).format('MM月DD日')} ▾</Text>
            </View>
          </Picker>
          <Picker mode="selector" range={storeRange} onChange={onStoreChange} value={storeIndex}>
            <View className={styles.filterItem}>
              <Text className={styles.filterLabel}>门店</Text>
              <Text className={styles.filterValue}>{storeRange[storeIndex]} ▾</Text>
            </View>
          </Picker>
        </View>
      </View>

      <View className={styles.tabs}>
        {tabs.map((tab) => (
          <Text
            key={tab.key}
            className={classnames(styles.tab, activeTab === tab.key && styles.tabActive)}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </Text>
        ))}
      </View>

      <View className={styles.content}>
        {filteredRecords.length === 0 ? (
          <View className={styles.emptySection}>
            <Text className={styles.emptyIcon}>📭</Text>
            <Text className={styles.emptyTitle}>当天暂无复核记录</Text>
            <Text className={styles.emptySubtitle}>{dayjs(selectedDate).format('YYYY年MM月DD日')} 没有复核操作</Text>
          </View>
        ) : (
          Object.keys(groupedByDate).map((date) => (
            <View key={date} className={styles.groupSection}>
              <Text className={styles.groupHeader}>
                {dayjs(date).format('YYYY年MM月DD日')}
              </Text>
              {groupedByDate[date].map((record) => (
                <View key={record.id} className={styles.recordCard}>
                  <View className={styles.recordTop}>
                    <View className={styles.recordLeft}>
                      <Text className={styles.storeName}>
                        {record.storeName}
                        <Text
                          className={classnames(
                            styles.verdictTag,
                            record.verdict === 'blocked' && styles.verdictBlocked,
                            record.verdict === 'caution' && styles.verdictCaution,
                            record.verdict === 'clear' && styles.verdictClear,
                          )}
                        >
                          {verdictLabels[record.verdict]}
                        </Text>
                      </Text>
                      <Text className={styles.recordDate}>复核日期：{record.date}</Text>
                    </View>
                    <Text
                      className={classnames(
                        styles.recordStatus,
                        record.status === 'approved' && styles.statusApproved,
                        record.status === 'rejected' && styles.statusRejected,
                        record.status === 'pending' && styles.statusPending,
                      )}
                    >
                      {reviewStatusLabels[record.status]}
                    </Text>
                  </View>

                  {record.reviewer && (
                    <View className={styles.recordRow}>
                      <Text className={styles.recordLabel}>复核人</Text>
                      <Text className={styles.recordValue}>{record.reviewer}</Text>
                    </View>
                  )}

                  {record.reviewedAt && (
                    <View className={styles.recordRow}>
                      <Text className={styles.recordLabel}>复核时间</Text>
                      <Text className={styles.recordValue}>{record.reviewedAt}</Text>
                    </View>
                  )}

                  {record.status === 'rejected' && (
                    <View className={styles.rejectReason}>
                      <Text className={styles.rejectReasonLabel}>退回原因</Text>
                      {(record.rejectReasons || []).filter((r) => r.checked).length > 0 && (
                        <View className={styles.rejectReasonTags}>
                          {(record.rejectReasons || []).filter((r) => r.checked).map((r) => (
                            <Text key={r.key} className={styles.rejectReasonTag}>✗ {r.label}</Text>
                          ))}
                        </View>
                      )}
                      {record.rejectReason && <Text className={styles.rejectReasonText}>{record.rejectReason}</Text>}
                    </View>
                  )}

                  {record.status === 'pending' && (
                    <View className={styles.recordRow}>
                      <Text className={styles.recordLabel}>状态</Text>
                      <Text className={styles.recordValue}>待院长复核，可在复核页操作</Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          ))
        )}
      </View>
    </View>
  );
};

export default HistoryPage;
