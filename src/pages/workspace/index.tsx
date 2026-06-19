import React, { useMemo } from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import dayjs from 'dayjs';
import classnames from 'classnames';
import { useAppStore } from '@/store/useStore';
import styles from './index.module.scss';

const formatAmount = (val: number): string => {
  return val.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
};

const verdictLabels: Record<string, string> = {
  blocked: '不可放行',
  caution: '需关注',
  clear: '可放行',
};

const WorkspacePage = () => {
  const { selectedDate, setSelectedStore, getStoreSummaryList, getReviewForStore } = useAppStore();
  const reviewRecordsState = useAppStore((s) => s.reviewRecords);
  const anomaliesState = useAppStore((s) => s.anomalies);
  const handoverRecordsState = useAppStore((s) => s.handoverRecords);

  const summaryList = useMemo(() => {
    return getStoreSummaryList(selectedDate);
  }, [selectedDate, reviewRecordsState, anomaliesState, handoverRecordsState]);

  const totalStores = summaryList.length;
  const approvedStores = summaryList.filter((s) => s.reviewStatus === 'approved');
  const rejectedStores = summaryList.filter((s) => s.reviewStatus === 'rejected');
  const noHandoverStores = summaryList.filter((s) => !s.handoverDone);
  const highRiskStores = summaryList.filter((s) => s.verdict === 'blocked');
  const cautionStores = summaryList.filter((s) => s.verdict === 'caution');

  const progressPercent = totalStores > 0 ? Math.round((approvedStores.length / totalStores) * 100) : 0;

  const goToReview = (storeId?: string) => {
    if (storeId) {
      setSelectedStore(storeId);
    }
    Taro.switchTab({ url: '/pages/review/index' });
  };

  const goToDaily = (storeId: string) => {
    setSelectedStore(storeId);
    Taro.switchTab({ url: '/pages/daily/index' });
  };

  const goToHistory = () => {
    Taro.navigateTo({ url: '/pages/history/index' });
  };

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>院长工作台</Text>
        <Text className={styles.headerSubtitle}>{dayjs(selectedDate).format('YYYY年MM月DD日')}</Text>
      </View>

      <View className={styles.progressSection}>
        <Text className={styles.progressTitle}>今日放行进度</Text>
        <View className={styles.progressBar}>
          <View className={styles.progressFill} style={{ width: `${progressPercent}%` }} />
        </View>
        <View className={styles.progressInfo}>
          <Text>已通过 {approvedStores.length}/{totalStores} 家门店</Text>
          <Text>{progressPercent}%</Text>
        </View>
      </View>

      <View className={styles.content}>
        {(rejectedStores.length > 0 || noHandoverStores.length > 0 || highRiskStores.length > 0) ? (
          <>
            <Text className={styles.sectionTitle}>待处理提醒</Text>

            {rejectedStores.map((store) => {
              const review = getReviewForStore(store.storeId, selectedDate);
              const reasonItems = review?.rejectReasons?.filter((r) => r.checked) || [];
              return (
                <View key={store.storeId} className={styles.alertCard} onClick={() => goToDaily(store.storeId)}>
                  <View className={classnames(styles.alertIcon, styles.alertIconDanger)}>
                    <Text>↩</Text>
                  </View>
                  <View className={styles.alertBody}>
                    <Text className={styles.alertLabel}>{store.storeName} · 院长已退回</Text>
                    <Text className={styles.alertDesc}>
                      {reasonItems.length > 0
                        ? reasonItems.map((r) => r.label).join('、')
                        : review?.rejectReason || '请查看退回原因'}
                    </Text>
                  </View>
                  <Text className={styles.alertArrow}>▸</Text>
                </View>
              );
            })}

            {noHandoverStores.map((store) => (
              <View key={store.storeId} className={styles.alertCard} onClick={() => goToDaily(store.storeId)}>
                <View className={classnames(styles.alertIcon, styles.alertIconWarning)}>
                  <Text>⏳</Text>
                </View>
                <View className={styles.alertBody}>
                  <Text className={styles.alertLabel}>{store.storeName} · 未交班</Text>
                  <Text className={styles.alertDesc}>今日尚未提交交班确认，无法进入复核</Text>
                </View>
                <Text className={styles.alertArrow}>▸</Text>
              </View>
            ))}

            {highRiskStores.filter((s) => s.reviewStatus !== 'rejected').map((store) => (
              <View key={store.storeId} className={styles.alertCard} onClick={() => goToReview(store.storeId)}>
                <View className={classnames(styles.alertIcon, styles.alertIconDanger)}>
                  <Text>⚠</Text>
                </View>
                <View className={styles.alertBody}>
                  <Text className={styles.alertLabel}>{store.storeName} · 不可放行</Text>
                  <Text className={styles.alertDesc}>
                    差额¥{formatAmount(store.totalDiscrepancy)} · {store.unresolvedAnomalyCount}条异常未解决
                  </Text>
                </View>
                <Text className={styles.alertArrow}>▸</Text>
              </View>
            ))}

            {cautionStores.filter((s) => s.reviewStatus !== 'rejected').map((store) => (
              <View key={store.storeId} className={styles.alertCard} onClick={() => goToReview(store.storeId)}>
                <View className={classnames(styles.alertIcon, styles.alertIconWarning)}>
                  <Text>⚡</Text>
                </View>
                <View className={styles.alertBody}>
                  <Text className={styles.alertLabel}>{store.storeName} · 需关注</Text>
                  <Text className={styles.alertDesc}>
                    {store.totalDiscrepancy > 0 ? `差额¥${formatAmount(store.totalDiscrepancy)}` : ''}
                    {store.totalOwed > 0 ? ` 欠费¥${formatAmount(store.totalOwed)}` : ''}
                    {store.unresolvedAnomalyCount > 0 ? ` ${store.unresolvedAnomalyCount}条异常` : ''}
                  </Text>
                </View>
                <Text className={styles.alertArrow}>▸</Text>
              </View>
            ))}
          </>
        ) : (
          <View className={styles.emptyAlerts}>
            <Text className={styles.emptyAlertsIcon}>✅</Text>
            <Text className={styles.emptyAlertsText}>今日无待处理事项</Text>
            <Text className={styles.emptyAlertsSub}>全部门店已通过复核</Text>
          </View>
        )}

        {(highRiskStores.length > 0 || cautionStores.length > 0) && (
          <>
            <Text className={styles.sectionTitle}>高风险门店</Text>
            {[...highRiskStores, ...cautionStores].map((store) => (
              <View key={store.storeId} className={styles.riskCard} onClick={() => goToReview(store.storeId)}>
                <View className={styles.riskHeader}>
                  <Text className={styles.riskStoreName}>{store.storeName}</Text>
                  <Text
                    className={classnames(
                      styles.riskVerdict,
                      store.verdict === 'blocked' && styles.riskBlocked,
                      store.verdict === 'caution' && styles.riskCaution,
                      store.verdict === 'clear' && styles.riskClear,
                    )}
                  >
                    {verdictLabels[store.verdict]}
                  </Text>
                </View>
                <View className={styles.riskMetrics}>
                  <View className={classnames(styles.riskMetric, store.totalDiscrepancy > 0 && styles.riskMetricDanger)}>
                    <Text className={styles.riskMetricValue}>{store.totalDiscrepancy > 0 ? `¥${formatAmount(store.totalDiscrepancy)}` : '无'}</Text>
                    <Text className={styles.riskMetricLabel}>差额</Text>
                  </View>
                  <View className={classnames(styles.riskMetric, store.totalOwed > 0 && styles.riskMetricDanger)}>
                    <Text className={styles.riskMetricValue}>¥{formatAmount(store.totalOwed)}</Text>
                    <Text className={styles.riskMetricLabel}>欠费</Text>
                  </View>
                  <View className={classnames(styles.riskMetric, store.unresolvedAnomalyCount > 0 && styles.riskMetricDanger)}>
                    <Text className={styles.riskMetricValue}>{store.unresolvedAnomalyCount}条</Text>
                    <Text className={styles.riskMetricLabel}>异常</Text>
                  </View>
                  <View className={classnames(styles.riskMetric, !store.handoverDone && styles.riskMetricDanger)}>
                    <Text className={styles.riskMetricValue}>{store.handoverDone ? '已交班' : '未交班'}</Text>
                    <Text className={styles.riskMetricLabel}>交班</Text>
                  </View>
                </View>
                <View className={styles.riskAction}>
                  <Text className={styles.riskActionText}>前往复核 →</Text>
                </View>
              </View>
            ))}
          </>
        )}
      </View>
    </View>
  );
};

export default WorkspacePage;
