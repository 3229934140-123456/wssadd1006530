import React, { useState, useMemo } from 'react';
import { View, Text, Picker, Textarea } from '@tarojs/components';
import Taro from '@tarojs/taro';
import dayjs from 'dayjs';
import classnames from 'classnames';
import { useAppStore } from '@/store/useStore';
import { storeList, getDailySummary } from '@/data/daily';
import { anomalyTypeLabels, anomalyStatusLabels } from '@/data/anomaly';
import type { AnomalySummary, RejectReasonItem } from '@/types/dental';
import { REJECT_REASON_OPTIONS } from '@/types/dental';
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
  const {
    selectedDate,
    getStoreSummaryList,
    submitReview,
    getReviewForStore,
    getReviewHistory,
    getAnomalySummaries,
    getHandoverSummary,
  } = useAppStore();
  const reviewRecordsState = useAppStore((s) => s.reviewRecords);
  const anomaliesState = useAppStore((s) => s.anomalies);
  const handoverRecordsState = useAppStore((s) => s.handoverRecords);

  const [expandedStoreId, setExpandedStoreId] = useState<string | null>(null);
  const [rejectingStoreId, setRejectingStoreId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectReasons, setRejectReasons] = useState<RejectReasonItem[]>(
    REJECT_REASON_OPTIONS.map((r) => ({ ...r, checked: false }))
  );

  const summaryList = useMemo(() => {
    return getStoreSummaryList(selectedDate);
  }, [selectedDate, reviewRecordsState, anomaliesState, handoverRecordsState]);

  const blockedCount = summaryList.filter((s) => s.verdict === 'blocked').length;
  const cautionCount = summaryList.filter((s) => s.verdict === 'caution').length;
  const approvedCount = summaryList.filter((s) => s.reviewStatus === 'approved').length;
  const pendingCount = summaryList.filter((s) => s.reviewStatus === 'pending').length;

  const toggleExpand = (storeId: string) => {
    setExpandedStoreId(expandedStoreId === storeId ? null : storeId);
    setRejectingStoreId(null);
  };

  const goToHistory = () => {
    Taro.navigateTo({ url: '/pages/history/index' });
  };

  const handleApprove = (storeId: string, storeName: string) => {
    submitReview(storeId, storeName, selectedDate, 'approved');
    Taro.showToast({ title: '已通过', icon: 'success', duration: 1500 });
  };

  const handleRejectStart = (storeId: string) => {
    setRejectingStoreId(storeId);
    setRejectReason('');
    setRejectReasons(REJECT_REASON_OPTIONS.map((r) => ({ ...r, checked: false })));
  };

  const handleRejectCancel = () => {
    setRejectingStoreId(null);
    setRejectReason('');
  };

  const toggleRejectReason = (key: string) => {
    setRejectReasons((prev) => prev.map((r) => r.key === key ? { ...r, checked: !r.checked } : r));
  };

  const handleRejectConfirm = (storeId: string, storeName: string) => {
    const checkedReasons = rejectReasons.filter((r) => r.checked);
    if (checkedReasons.length === 0 && !rejectReason.trim()) {
      Taro.showToast({ title: '请勾选或填写退回原因', icon: 'none', duration: 1500 });
      return;
    }
    submitReview(storeId, storeName, selectedDate, 'rejected', rejectReason.trim(), rejectReasons);
    setRejectingStoreId(null);
    setRejectReason('');
    setRejectReasons(REJECT_REASON_OPTIONS.map((r) => ({ ...r, checked: false })));
    Taro.showToast({ title: '已退回', icon: 'none', duration: 1500 });
  };

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>院长复核</Text>
        <Text className={styles.headerSubtitle}>{dayjs(selectedDate).format('YYYY年MM月DD日')} 各门店复核状态</Text>
        <View className={styles.topRow}>
          <View className={styles.dateRow}>
            <Text className={styles.dateLabel}>复核日期</Text>
            <Text className={styles.dateValue}>{dayjs(selectedDate).format('MM月DD日')}</Text>
          </View>
          <View className={styles.historyEntry} onClick={goToHistory}>
            <Text>📋 复核历史</Text>
          </View>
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
        <View className={classnames(styles.statCard, styles.statApproved)}>
          <Text className={styles.statValue}>{approvedCount}</Text>
          <Text className={styles.statLabel}>已通过</Text>
        </View>
        <View className={classnames(styles.statCard, styles.statPending)}>
          <Text className={styles.statValue}>{pendingCount}</Text>
          <Text className={styles.statLabel}>待复核</Text>
        </View>
      </View>

      <View className={styles.content}>
        {summaryList.map((store) => {
          const isExpanded = expandedStoreId === store.storeId;
          const review = getReviewForStore(store.storeId, selectedDate);
          const reviewHistory = getReviewHistory(store.storeId, selectedDate);
          const dailySummary = getDailySummary(store.storeId, selectedDate);
          const anomalySummaries = getAnomalySummaries(store.storeId, selectedDate);
          const handoverSummary = getHandoverSummary(store.storeId, selectedDate);
          const isRejecting = rejectingStoreId === store.storeId;

          return (
            <View key={store.storeId} className={styles.storeCard} onClick={() => toggleExpand(store.storeId)}>
              <View className={styles.storeCardHeader}>
                <View className={styles.storeLeft}>
                  <Text className={styles.storeName}>{store.storeName}</Text>
                  <View className={styles.reviewStatusLine}>
                    <Text
                      className={classnames(
                        styles.reviewStatusTag,
                        (!review || review.status === 'pending') && styles.reviewStatusPending,
                        review?.status === 'approved' && styles.reviewStatusApproved,
                        review?.status === 'rejected' && styles.reviewStatusRejected,
                      )}
                    >
                      {review ? reviewStatusLabels[review.status] : '待复核'}
                    </Text>
                    {review?.status === 'approved' && review.reviewedAt && (
                      <Text className={styles.reviewStatusTag}>{review.reviewedAt}</Text>
                    )}
                    {review?.status === 'rejected' && review.rejectReason && (
                      <Text className={classnames(styles.reviewStatusTag, styles.reviewStatusRejected)}>
                        已退回：{review.rejectReason.length > 15 ? review.rejectReason.slice(0, 15) + '…' : review.rejectReason}
                      </Text>
                    )}
                  </View>
                </View>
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

              {!isExpanded && (
                <View className={styles.expandHint}>
                  <Text>↓ 点击展开查看异常、交班明细</Text>
                </View>
              )}

              {isExpanded && (
                <>
                  {reviewHistory.length > 1 && (
                    <>
                      <Text className={styles.sectionTitle}>复核历史 ({reviewHistory.length} 次)</Text>
                      <View className={styles.historyTimeline}>
                        {reviewHistory.map((h, idx) => (
                          <View key={h.id || idx} className={styles.historyItem}>
                            <View className={styles.historyHeader}>
                              <Text
                                className={classnames(
                                  styles.historyStatus,
                                  h.status === 'approved' && styles.historyApproved,
                                  h.status === 'rejected' && styles.historyRejected,
                                  h.status === 'pending' && styles.historyPending,
                                )}
                              >
                                {reviewStatusLabels[h.status]}
                              </Text>
                              {h.reviewedAt && <Text className={styles.historyTime}>{h.reviewedAt}</Text>}
                            </View>
                            {h.reviewer && <Text className={styles.historyReviewer}>复核人：{h.reviewer}</Text>}
                            {h.status === 'rejected' && h.rejectReason && (
                              <Text className={styles.historyReason}>退回原因：{h.rejectReason}</Text>
                            )}
                          </View>
                        ))}
                      </View>
                    </>
                  )}

                  <Text className={styles.sectionTitle}>异常摘要 ({anomalySummaries.length} 条)</Text>
                  {anomalySummaries.length === 0 ? (
                    <View className={styles.emptySection}>
                      <Text>当日无异常</Text>
                    </View>
                  ) : (
                    <View className={styles.anomalyList}>
                      {anomalySummaries.map((a: AnomalySummary) => (
                        <View key={a.id} className={styles.anomalyItem}>
                          <View className={styles.anomalyTop}>
                            <Text className={styles.anomalyPatient}>
                              {a.patientName} · {a.treatmentItem}
                            </Text>
                            <Text
                              className={classnames(
                                styles.anomalyStatus,
                                a.status === 'pending' && styles.anomalyStatusPending,
                                a.status === 'followed_up' && styles.anomalyStatusFollowed,
                                a.status === 'resolved' && styles.anomalyStatusResolved,
                              )}
                            >
                              {anomalyStatusLabels[a.status]}
                            </Text>
                          </View>
                          <Text className={styles.anomalyMiddle}>
                            {anomalyTypeLabels[a.anomalyType]}
                            {a.discrepancy > 0 && ` · 差额¥${formatAmount(a.discrepancy)}`}
                          </Text>
                          {a.latestMessage && (
                            <Text className={styles.anomalyMsg}>
                              💬 {a.latestMessageTime}：{a.latestMessage}
                            </Text>
                          )}
                        </View>
                      ))}
                    </View>
                  )}

                  <Text className={styles.sectionTitle}>交班摘要</Text>
                  {!handoverSummary.hasHandover ? (
                    <View className={styles.emptySection}>
                      <Text>尚未提交交班确认</Text>
                    </View>
                  ) : (
                    <>
                      <View className={styles.checksList}>
                        {handoverSummary.checks.map((c) => (
                          <Text
                            key={c.key}
                            className={classnames(
                              styles.checkTag,
                              c.checked ? styles.checkTagDone : styles.checkTagUndone,
                            )}
                          >
                            {c.checked ? '✓' : '✗'} {c.label}
                          </Text>
                        ))}
                      </View>
                      <View className={styles.sectionRow}>
                        <Text className={styles.sectionLabel}>提交人</Text>
                        <Text className={styles.sectionValue}>{handoverSummary.submittedBy}</Text>
                      </View>
                      <View className={styles.sectionRow}>
                        <Text className={styles.sectionLabel}>提交时间</Text>
                        <Text className={styles.sectionValue}>{handoverSummary.submittedAt}</Text>
                      </View>
                      {handoverSummary.remark && (
                        <Text className={styles.remarkText}>备注：{handoverSummary.remark}</Text>
                      )}
                    </>
                  )}

                  {dailySummary && dailySummary.owedPatients.length > 0 && (
                    <>
                      <Text className={styles.sectionTitle}>欠费名单 ({dailySummary.owedPatients.length}人)</Text>
                      <View className={styles.sectionRow}>
                        <Text className={styles.sectionValue}>
                          {dailySummary.owedPatients.map((p) => `${p.patientName} ¥${p.owedAmount}`).join('、')}
                        </Text>
                      </View>
                    </>
                  )}

                  {review?.status === 'approved' ? (
                    <View className={styles.actions}>
                      <View className={styles.btnDone}>
                        <Text>已通过 · {review.reviewer} · {review.reviewedAt}</Text>
                      </View>
                    </View>
                  ) : isRejecting ? (
                    <>
                      <Text className={styles.sectionTitle}>选择退回原因</Text>
                      <View className={styles.rejectReasonChecks}>
                        {rejectReasons.map((item) => (
                          <View
                            key={item.key}
                            className={classnames(styles.rejectReasonCheck, item.checked && styles.rejectReasonCheckActive)}
                            onClick={(e) => { e.stopPropagation(); toggleRejectReason(item.key); }}
                          >
                            <Text className={styles.rejectReasonCheckIcon}>{item.checked ? '☑' : '☐'}</Text>
                            <Text className={styles.rejectReasonCheckLabel}>{item.label}</Text>
                          </View>
                        ))}
                      </View>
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
