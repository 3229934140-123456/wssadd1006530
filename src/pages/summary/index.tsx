import React, { useState, useMemo } from 'react';
import { View, Text, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import dayjs from 'dayjs';
import classnames from 'classnames';
import { useAppStore } from '@/store/useStore';
import styles from './index.module.scss';

const formatAmount = (val: number): string => {
  return val.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
};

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

type SortKey = 'totalReceivable' | 'totalReceived' | 'totalOwed' | 'totalDiscrepancy' | 'unresolvedAnomalyCount';

const sortOptions: Array<{ key: SortKey; label: string }> = [
  { key: 'totalDiscrepancy', label: '差额' },
  { key: 'totalOwed', label: '欠费' },
  { key: 'unresolvedAnomalyCount', label: '异常数' },
  { key: 'totalReceivable', label: '应收' },
  { key: 'totalReceived', label: '实收' },
];

const SummaryPage = () => {
  const { selectedDate, setSelectedDate, getStoreSummaryList } = useAppStore();
  const reviewRecordsState = useAppStore((s) => s.reviewRecords);
  const anomaliesState = useAppStore((s) => s.anomalies);
  const handoverRecordsState = useAppStore((s) => s.handoverRecords);

  const [sortKey, setSortKey] = useState<SortKey>('totalDiscrepancy');

  const rawSummaryList = useMemo(() => {
    return getStoreSummaryList(selectedDate);
  }, [selectedDate, reviewRecordsState, anomaliesState, handoverRecordsState]);

  const summaryList = useMemo(() => {
    return [...rawSummaryList].sort((a, b) => {
      if (sortKey === 'unresolvedAnomalyCount') {
        return b[sortKey] - a[sortKey];
      }
      return b[sortKey] - a[sortKey];
    });
  }, [rawSummaryList, sortKey]);

  const totals = useMemo(() => {
    return rawSummaryList.reduce(
      (acc, s) => ({
        totalReceivable: acc.totalReceivable + s.totalReceivable,
        totalReceived: acc.totalReceived + s.totalReceived,
        totalDiscrepancy: acc.totalDiscrepancy + s.totalDiscrepancy,
        totalOwed: acc.totalOwed + s.totalOwed,
        unresolvedAnomalyCount: acc.unresolvedAnomalyCount + s.unresolvedAnomalyCount,
      }),
      { totalReceivable: 0, totalReceived: 0, totalDiscrepancy: 0, totalOwed: 0, unresolvedAnomalyCount: 0 }
    );
  }, [rawSummaryList]);

  const onDateChange = (e) => {
    setSelectedDate(e.detail.value);
  };

  const goToHistory = () => {
    Taro.navigateTo({ url: '/pages/history/index' });
  };

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>日报汇总</Text>
        <Text className={styles.headerSubtitle}>{dayjs(selectedDate).format('YYYY年MM月DD日')} 全部门店</Text>
        <View className={styles.topRow}>
          <Picker mode="date" value={selectedDate} onChange={onDateChange}>
            <View className={styles.dateRow}>
              <Text className={styles.dateLabel}>汇总日期</Text>
              <View className={styles.datePicker}>
                <Text>{dayjs(selectedDate).format('MM月DD日')} ▾</Text>
              </View>
            </View>
          </Picker>
          <View className={styles.historyEntry} onClick={goToHistory}>
            <Text>📋 复核历史</Text>
          </View>
        </View>
      </View>

      <View className={styles.totalCard}>
        <Text className={styles.totalTitle}>全部门店合计</Text>
        <View className={styles.totalMetrics}>
          <View className={styles.totalMetric}>
            <Text className={styles.totalMetricValue}>¥{formatAmount(totals.totalReceivable)}</Text>
            <Text className={styles.totalMetricLabel}>应收</Text>
          </View>
          <View className={styles.totalMetric}>
            <Text className={styles.totalMetricValue}>¥{formatAmount(totals.totalReceived)}</Text>
            <Text className={styles.totalMetricLabel}>实收</Text>
          </View>
          <View className={classnames(styles.totalMetric, totals.totalDiscrepancy > 0 && styles.totalMetricDanger)}>
            <Text className={styles.totalMetricValue}>
              {totals.totalDiscrepancy > 0 ? `¥${formatAmount(totals.totalDiscrepancy)}` : '无'}
            </Text>
            <Text className={styles.totalMetricLabel}>差额</Text>
          </View>
          <View className={classnames(styles.totalMetric, totals.totalOwed > 0 && styles.totalMetricDanger)}>
            <Text className={styles.totalMetricValue}>¥{formatAmount(totals.totalOwed)}</Text>
            <Text className={styles.totalMetricLabel}>欠费</Text>
          </View>
          <View className={classnames(styles.totalMetric, totals.unresolvedAnomalyCount > 0 && styles.totalMetricDanger)}>
            <Text className={styles.totalMetricValue}>{totals.unresolvedAnomalyCount}条</Text>
            <Text className={styles.totalMetricLabel}>未解决异常</Text>
          </View>
        </View>
      </View>

      <View className={styles.sortBar}>
        <Text className={styles.sortLabel}>排序：</Text>
        {sortOptions.map((opt) => (
          <Text
            key={opt.key}
            className={classnames(styles.sortTab, sortKey === opt.key && styles.sortTabActive)}
            onClick={() => setSortKey(opt.key)}
          >
            {opt.label}{sortKey === opt.key ? ' ↓' : ''}
          </Text>
        ))}
      </View>

      <View className={styles.content}>
        {summaryList.map((store) => {
          const risks: Array<{ label: string; level: 'danger' | 'warning' | 'safe' }> = [];
          if (store.totalDiscrepancy > 0) risks.push({ label: `差额¥${formatAmount(store.totalDiscrepancy)}`, level: 'danger' });
          if (store.totalOwed > 0) risks.push({ label: `欠费¥${formatAmount(store.totalOwed)}`, level: 'warning' });
          if (store.unresolvedAnomalyCount > 0) risks.push({ label: `${store.unresolvedAnomalyCount}条异常`, level: 'danger' });
          if (!store.handoverDone) risks.push({ label: '未交班', level: 'danger' });
          if (risks.length === 0) risks.push({ label: '无风险', level: 'safe' });

          return (
            <View key={store.storeId} className={styles.storeCard}>
              <View className={styles.storeCardHeader}>
                <View className={styles.storeLeft}>
                  <Text className={styles.storeName}>{store.storeName}</Text>
                  <View className={styles.reviewStatusLine}>
                    <Text
                      className={classnames(
                        styles.statusTag,
                        store.reviewStatus === 'approved' && styles.statusApproved,
                        store.reviewStatus === 'rejected' && styles.statusRejected,
                        store.reviewStatus === 'pending' && styles.statusPending,
                      )}
                    >
                      {reviewStatusLabels[store.reviewStatus]}
                    </Text>
                  </View>
                </View>
                <Text
                  className={classnames(
                    styles.verdictTag,
                    store.verdict === 'blocked' && styles.verdictBlocked,
                    store.verdict === 'caution' && styles.verdictCaution,
                    store.verdict === 'clear' && styles.verdictClear,
                  )}
                >
                  {verdictLabels[store.verdict]}
                </Text>
              </View>

              <View className={styles.storeMetrics}>
                <View className={styles.metric}>
                  <Text className={styles.metricValue}>¥{formatAmount(store.totalReceivable)}</Text>
                  <Text className={styles.metricLabel}>应收</Text>
                </View>
                <View className={styles.metric}>
                  <Text className={styles.metricValue}>¥{formatAmount(store.totalReceived)}</Text>
                  <Text className={styles.metricLabel}>实收</Text>
                </View>
                <View className={classnames(styles.metric, store.totalDiscrepancy > 0 && styles.metricDanger)}>
                  <Text className={styles.metricValue}>
                    {store.totalDiscrepancy > 0 ? `¥${formatAmount(store.totalDiscrepancy)}` : '无'}
                  </Text>
                  <Text className={styles.metricLabel}>差额</Text>
                </View>
                <View className={classnames(styles.metric, store.totalOwed > 0 && styles.metricDanger)}>
                  <Text className={styles.metricValue}>¥{formatAmount(store.totalOwed)}</Text>
                  <Text className={styles.metricLabel}>欠费</Text>
                </View>
              </View>

              <View className={styles.riskBar}>
                <Text className={styles.riskLabel}>风险点</Text>
                <View className={styles.riskItems}>
                  {risks.map((risk, idx) => (
                    <Text
                      key={idx}
                      className={classnames(
                        styles.riskItem,
                        risk.level === 'warning' && styles.riskItemWarning,
                        risk.level === 'safe' && styles.riskItemSafe,
                      )}
                    >
                      {risk.label}
                    </Text>
                  ))}
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default SummaryPage;
