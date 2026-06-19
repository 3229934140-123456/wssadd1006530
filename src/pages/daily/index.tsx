import React, { useState, useMemo } from 'react';
import { View, Text, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import dayjs from 'dayjs';
import classnames from 'classnames';
import { useAppStore } from '@/store/useStore';
import { storeList, dailySummaryData } from '@/data/daily';
import { anomalyData } from '@/data/anomaly';
import SummaryCard from '@/components/SummaryCard';
import CategoryRow from '@/components/CategoryRow';
import styles from './index.module.scss';

const formatAmount = (val: number): string => {
  return val.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
};

const DailyPage = () => {
  const { selectedStoreId, selectedDate, setSelectedStore, setSelectedDate } = useAppStore();
  const [storeIndex, setStoreIndex] = useState(
    storeList.findIndex((s) => s.storeId === selectedStoreId) || 0
  );

  const summary = useMemo(() => {
    return dailySummaryData[selectedStoreId] || dailySummaryData['store_001'];
  }, [selectedStoreId]);

  const anomalyCount = useMemo(() => {
    const records = anomalyData[selectedStoreId] || [];
    return records.filter((r) => !r.resolved).length;
  }, [selectedStoreId]);

  const onStoreChange = (e) => {
    const idx = e.detail.value;
    setStoreIndex(idx);
    setSelectedStore(storeList[idx].storeId);
  };

  const onDateChange = (e) => {
    setSelectedDate(e.detail.value);
  };

  const goToAnomaly = () => {
    Taro.switchTab({ url: '/pages/anomaly/index' });
  };

  const goToHandover = () => {
    Taro.switchTab({ url: '/pages/handover/index' });
  };

  const onCategoryClick = (categoryName: string) => {
    Taro.switchTab({ url: '/pages/anomaly/index' });
  };

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <View className={styles.selectorRow}>
          <Picker mode="selector" range={storeList.map((s) => s.storeName)} onChange={onStoreChange} value={storeIndex}>
            <View className={styles.storePicker}>
              <Text className={styles.storePickerText}>{storeList[storeIndex]?.storeName} ▾</Text>
            </View>
          </Picker>
          <Picker mode="date" value={selectedDate} onChange={onDateChange}>
            <View className={styles.datePicker}>
              <Text className={styles.datePickerText}>{dayjs(selectedDate).format('MM月DD日')} ▾</Text>
            </View>
          </Picker>
        </View>
        <Text className={styles.headerTitle}>日结概览</Text>
        <Text className={styles.headerSubtitle}>{dayjs(selectedDate).format('YYYY年MM月DD日')} 账目汇总</Text>
      </View>

      <View className={styles.content}>
        <View className={styles.summaryGrid}>
          <View className={styles.summaryItem}>
            <SummaryCard label="应收总额" value={summary.totalReceivable} type="receivable" />
          </View>
          <View className={styles.summaryItem}>
            <SummaryCard label="实收总额" value={summary.totalReceived} type="received" />
          </View>
          <View className={styles.summaryItem}>
            <SummaryCard label="差额" value={summary.totalDiscrepancy} type="discrepancy" />
          </View>
          <View className={styles.summaryItem}>
            <SummaryCard label="欠费" value={summary.totalOwed} type="owed" />
          </View>
          <View className={styles.summaryItem}>
            <SummaryCard label="退款" value={summary.totalRefund} type="refund" />
          </View>
          <View className={styles.summaryItem}>
            <SummaryCard label="预收消耗" value={summary.totalPrepaidConsumed} type="prepaid" />
          </View>
        </View>

        <View className={styles.categoryCard}>
          <View className={styles.cardHeader}>
            <Text className={styles.cardTitle}>分科明细</Text>
            <Text className={styles.cardHint}>应收 / 实收 / 差额</Text>
          </View>

          <View className={styles.tableHeader}>
            <Text className={styles.thName}>科目</Text>
            <Text className={styles.thData}>应收</Text>
            <Text className={styles.thData}>实收</Text>
            <Text className={styles.thData}>差额</Text>
            <Text className={styles.thArrow}></Text>
          </View>

          {summary.categories.map((cat) => (
            <CategoryRow
              key={cat.name}
              category={cat}
              onClick={() => onCategoryClick(cat.name)}
            />
          ))}

          <View className={styles.totalRow}>
            <Text className={styles.totalLabel}>合计</Text>
            <Text className={styles.totalData}>¥{formatAmount(summary.totalReceivable)}</Text>
            <Text className={styles.totalData}>¥{formatAmount(summary.totalReceived)}</Text>
            <Text className={classnames(styles.totalData, summary.totalDiscrepancy > 0 && styles.totalDanger)}>
              {summary.totalDiscrepancy > 0 ? `¥${formatAmount(summary.totalDiscrepancy)}` : '-'}
            </Text>
          </View>
        </View>
      </View>

      <View className={styles.bottomBar}>
        <View className={styles.badgeWrapper}>
          <View className={styles.btnAnomaly} onClick={goToAnomaly}>
            <Text className={styles.btnAnomalyText}>异常追问{anomalyCount > 0 ? ` (${anomalyCount})` : ''}</Text>
          </View>
          {anomalyCount > 0 && (
            <View className={styles.discrepancyBadge}>
              <Text className={styles.discrepancyBadgeText}>{anomalyCount}</Text>
            </View>
          )}
        </View>
        <View className={styles.btnHandover} onClick={goToHandover}>
          <Text className={styles.btnHandoverText}>去交班</Text>
        </View>
      </View>
    </View>
  );
};

export default DailyPage;
