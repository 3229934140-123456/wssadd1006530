import React, { useState, useMemo } from 'react';
import { View, Text, Picker, Textarea } from '@tarojs/components';
import Taro from '@tarojs/taro';
import dayjs from 'dayjs';
import classnames from 'classnames';
import { useAppStore } from '@/store/useStore';
import { storeList, getDailySummary } from '@/data/daily';
import styles from './index.module.scss';

const formatAmount = (val: number): string => {
  return val.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
};

const verdictLabels: Record<string, string> = {
  blocked: '不可放行',
  caution: '需关注',
  clear: '可放行',
};

const reviewStatusLabels: Record<string, string> = {
  pending: '待复核',
  approved: '已通过',
  rejected: '已退回',
};

const ReviewPage = () => {
  const { getStoreSummaryList, submitReview, getReviewForStore, getUnresolvedCount, getHandoverForDate } = useAppStore();
  const reviewRecordsState = useAppStore((s) => s.reviewRecords);
  const selectedDate = useAppStore((s) => s.selectedDate);

  const [expandedStoreId, setExpandedStoreId] = useState<string | null>(null);
  const [rejectingStoreId, setRejectingStoreId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const summaryList = useMemo(() => {
    return getStoreSummaryList(selectedDate);
  }, [selectedDate, reviewRecordsState]);

  const blockedCount = summaryList.filter((s) => s.verdict === 'blocked').length;
  const cautionCount = summaryList.filter((s) => s.verdict === 'caution').length;
  const clearCount = summaryList.filter((s) => s.verdict === 'clear').length;

  const toggleExpand = (storeId: string) => {
    setExpandedStoreId(expandedStoreId === storeId ? null : storeId);
    setRejectingStoreId(null);
  };

  const handleApprove = (storeId: string, storeName: string) => {
    submitReview(storeId, storeName, selectedDate, 'approved');
    Taro.showToast({ title: '已通过', icon: 'success', duration: 1500 });
  };

  const handleRejectStart = (storeId: string) => {
    setRejectingStoreId(storeId);
    setRejectReason('');
  };

  const handleRejectCancel = () => {
    setRejectingStoreId(null);
    setRejectReason('');
  };

  const handleRejectConfirm = (storeId: string, storeName: string) => {
    if (!rejectReason.trim()) {
      Taro.showToast({ title: '请填写退回原因', icon: 'none', duration: 1500 });
      return;
    }
    submitReview(storeId, storeName, selectedDate, 'rejected', rejectReason.trim());
    setRejectingStoreId(null);
    setRejectReason('');
    Taro.showToast({ title: '已退回', icon: 'none', duration: 1500 });
  };

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>院长复核</Text>
        <Text className={styles.headerSubtitle}>{dayjs(selectedDate).format('YYYY年MM月DD日')} 各门店复核状态</Text>
        <View className={styles.dateRow}>
          <Text className={styles.dateLabel}>复核日期</Text>
          <Text className={styles.dateValue}>{dayjs(selectedDate).format('MM月DD日')}</Text>
        </View>
      </View>

      <View className={styles.statsRow}>
        <View className={classnames(styles.statCard, styles.statBlocked)}>
          <Text className={styles.statValue}>{blockedCount}</Text>
          <Text className={styles.statLabel}>不可放行</Text>
        </View>
        <View className={classnames(styles.statCard, styles.statCaution)}>
          <Text className={styles.statValue}>{cautionCount}</Text>
          <Text className={styles.statLabel}>需关注</Text>
        </View>
        <View className={classnames(styles.statCard, styles.statClear)}>
          <Text className={styles.statValue}>{clearCount}</Text>
          <Text className={styles.statLabel}>可放行</Text>
        </View>
      </View>

      <View className={styles.content}>
        {summaryList.map((store) => {
          const isExpanded = expandedStoreId === store.storeId;
          const review = getReviewForStore(store.storeId, selectedDate);
          const dailySummary = getDailySummary(store.storeId, selectedDate);
          const isRejecting = rejectingStoreId === store.storeId;

          return (
            <View key={store.storeId} className={styles.storeCard} onClick={() => toggleExpand(store.storeId)}>
              <View className={styles.storeCardHeader}>
                <Text className={styles.storeName}>{store.storeName}</Text>
                <Text
                  className={classnames(
                    styles.verdictBadge,
                    store.verdict === 'blocked' && styles.verdictBlocked,
                    store.verdict === 'caution' && styles.verdictCaution,
                    store.verdict === 'clear' && styles.verdictClear,
                  )}
                >
                  {verdictLabels[store.verdict]}
                </Text>
              </View>

              <View className={styles.storeMetrics}>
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
                <View className={classnames(styles.metric, store.unresolvedAnomalyCount > 0 && styles.metricDanger)}>
                  <Text className={styles.metricValue}>{store.unresolvedAnomalyCount}条</Text>
                  <Text className={styles.metricLabel}>未解决异常</Text>
                </View>
                <View className={classnames(styles.metric, !store.handoverDone && styles.metricDanger)}>
                  <Text className={styles.metricValue}>{store.handoverDone ? '已交班' : '未交班'}</Text>
                  <Text className={styles.metricLabel}>交班</Text>
                </View>
              </View>

              {isExpanded && (
                <>
                  <View className={styles.reviewStatusRow}>
                    <Text className={styles.reviewStatusLabel}>复核状态</Text>
                    <Text
                      className={classnames(
                        styles.reviewStatusValue,
                        (!review || review.status === 'pending') && styles.reviewPending,
                        review?.status === 'approved' && styles.reviewApproved,
                        review?.status === 'rejected' && styles.reviewRejected,
                      )}
                    >
                      {review ? reviewStatusLabels[review.status] : '待复核'}
                    </Text>
                  </View>

                  {review?.status === 'approved' && review.reviewedAt && (
                    <View className={styles.reviewStatusRow}>
                      <Text className={styles.reviewStatusLabel}>通过时间</Text>
                      <Text className={styles.reviewStatusValue}>{review.reviewedAt}</Text>
                    </View>
                  )}

                  {review?.status === 'rejected' && review.rejectReason && (
                    <View className={styles.rejectReason}>
                      <Text className={styles.rejectReasonLabel}>退回原因</Text>
                      <Text className={styles.rejectReasonText}>{review.rejectReason}</Text>
                    </View>
                  )}

                  {dailySummary && dailySummary.owedPatients.length > 0 && (
                    <View className={styles.reviewStatusRow}>
                      <Text className={styles.reviewStatusLabel}>欠费名单</Text>
                      <Text className={classnames(styles.reviewStatusValue, styles.metricDanger)}>
                        {dailySummary.owedPatients.map((p) => `${p.patientName}¥${p.owedAmount}`).join('、')}
                      </Text>
                    </View>
                  )}

                  {review?.status === 'approved' ? (
                    <View className={styles.actions}>
                      <View className={styles.btnDone}>
                        <Text>已通过 · {review.reviewer} · {review.reviewedAt}</Text>
                      </View>
                    </View>
                  ) : isRejecting ? (
                    <>
                      <Textarea
                        className={styles.rejectInput}
                        placeholder="请填写退回原因，如：欠费名单未交接、异常未说明..."
                        value={rejectReason}
                        onInput={(e) => setRejectReason(e.detail.value)}
                        maxlength={200}
                      />
                      <View className={styles.rejectActions}>
                        <View className={styles.btnCancelReject} onClick={(e) => { e.stopPropagation(); handleRejectCancel(); }}>
                          <Text>取消</Text>
                        </View>
                        <View className={styles.btnConfirmReject} onClick={(e) => { e.stopPropagation(); handleRejectConfirm(store.storeId, store.storeName); }}>
                          <Text>确认退回</Text>
                        </View>
                      </View>
                    </>
                  ) : (
                    <View className={styles.actions}>
                      <View className={styles.btnApprove} onClick={(e) => { e.stopPropagation(); handleApprove(store.storeId, store.storeName); }}>
                        <Text>通过</Text>
                      </View>
                      <View className={styles.btnReject} onClick={(e) => { e.stopPropagation(); handleRejectStart(store.storeId); }}>
                        <Text>退回</Text>
                      </View>
                    </View>
                  )}
                </>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default ReviewPage;
