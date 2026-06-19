import React, { useState, useMemo } from 'react';
import { View, Text, Textarea } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import dayjs from 'dayjs';
import { useAppStore } from '@/store/useStore';
import { storeList, getDailySummary } from '@/data/daily';
import CheckItem from '@/components/CheckItem';
import type { HandoverCheckItem, HandoverRecord } from '@/types/dental';
import styles from './index.module.scss';

const formatAmount = (val: number): string => {
  return val.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
};

const HandoverPage = () => {
  const { selectedStoreId, selectedDate, submitHandover, getHandoverForDate, getHandoverRecords, getReviewForStore } = useAppStore();

  const storeName = storeList.find((s) => s.storeId === selectedStoreId)?.storeName || '';
  const summary = getDailySummary(selectedStoreId, selectedDate);
  const existingHandover = getHandoverForDate(selectedStoreId, selectedDate);
  const reviewRecord = getReviewForStore(selectedStoreId, selectedDate);

  const handoverRecordsState = useAppStore((s) => s.handoverRecords);
  const reviewRecordsState = useAppStore((s) => s.reviewRecords);

  const isRejected = reviewRecord?.status === 'rejected';
  const canResubmit = isRejected && !!existingHandover;

  const allHistory = useMemo(() => {
    return getHandoverRecords(selectedStoreId);
  }, [selectedStoreId, handoverRecordsState]);

  const [checks, setChecks] = useState<HandoverCheckItem[]>(
    existingHandover
      ? existingHandover.checks
      : [
          { key: 'cash_in_bag', label: '现金已入袋', checked: false },
          { key: 'pos_photoed', label: 'POS小票已拍照', checked: false },
          { key: 'debt_handed', label: '欠费名单已交接', checked: false },
        ]
  );
  const [remark, setRemark] = useState(existingHandover?.remark || '');
  const [resubmitMode, setResubmitMode] = useState(false);

  const submitted = !!existingHandover && !resubmitMode;
  const allChecked = useMemo(() => checks.every((c) => c.checked), [checks]);

  const toggleCheck = (key: string, checked: boolean) => {
    setChecks((prev) => prev.map((c) => (c.key === key ? { ...c, checked } : c)));
  };

  const handleSubmit = () => {
    if (!allChecked || (submitted && !resubmitMode)) return;
    submitHandover(selectedStoreId, storeName, selectedDate, checks, remark, '李院长');
    setResubmitMode(false);
    Taro.showToast({
      title: canResubmit ? '已重新提交复核' : '交班确认成功',
      icon: 'success',
      duration: 2000,
    });
  };

  const handleResubmit = () => {
    setResubmitMode(true);
  };

  return (
    <View className={styles.page}>
      <View className={styles.topBar}>
        <View className={styles.storeInfo}>
          <Text className={styles.storeName}>{storeName}</Text>
          <Text className={styles.dateInfo}>{dayjs(selectedDate).format('YYYY年MM月DD日')} 交班确认</Text>
        </View>
        <View className={classnames(styles.statusBadge, submitted ? styles.statusDone : styles.statusPending)}>
          <Text className={classnames(styles.statusText, submitted ? styles.statusDoneText : styles.statusPendingText)}>
            {submitted ? '已交班' : '待确认'}
          </Text>
        </View>
      </View>

      <View className={styles.content}>
        {isRejected && !resubmitMode && (
          <View className={styles.rejectBanner}>
            <Text className={styles.rejectBannerIcon}>⚠</Text>
            <View className={styles.rejectBannerContent}>
              <Text className={styles.rejectBannerTitle}>院长已退回</Text>
              {(reviewRecord.rejectReasons || []).filter((r) => r.checked).length > 0 && (
                <View className={styles.rejectReasonTags}>
                  {(reviewRecord.rejectReasons || []).filter((r) => r.checked).map((r) => (
                    <Text key={r.key} className={styles.rejectReasonTag}>✗ {r.label}</Text>
                  ))}
                </View>
              )}
              {reviewRecord.rejectReason && <Text className={styles.rejectBannerText}>{reviewRecord.rejectReason}</Text>}
            </View>
          </View>
        )}

        {reviewRecord?.status === 'approved' && !resubmitMode && (
          <View className={styles.approvedBanner}>
            <Text className={styles.approvedBannerIcon}>✓</Text>
            <View className={styles.approvedBannerContent}>
              <Text className={styles.approvedBannerTitle}>复核已通过</Text>
              <Text className={styles.approvedBannerText}>{reviewRecord.reviewer} · {reviewRecord.reviewedAt}</Text>
            </View>
          </View>
        )}

        {reviewRecord?.status === 'pending' && submitted && (
          <View className={styles.pendingBanner}>
            <Text className={styles.pendingBannerIcon}>⏳</Text>
            <View className={styles.pendingBannerContent}>
              <Text className={styles.pendingBannerTitle}>待院长复核</Text>
              <Text className={styles.pendingBannerText}>已提交，等待院长远程复核</Text>
            </View>
          </View>
        )}

        {summary && (
          <View className={styles.summaryCard}>
            <Text className={styles.summaryTitle}>今日账目速览</Text>
            <View className={styles.summaryRow}>
              <Text className={styles.summaryLabel}>应收总额</Text>
              <Text className={styles.summaryValue}>¥{formatAmount(summary.totalReceivable)}</Text>
            </View>
            <View className={styles.summaryRow}>
              <Text className={styles.summaryLabel}>实收总额</Text>
              <Text className={styles.summaryValue}>¥{formatAmount(summary.totalReceived)}</Text>
            </View>
            <View className={styles.summaryRow}>
              <Text className={styles.summaryLabel}>差额</Text>
              <Text className={classnames(styles.summaryValue, summary.totalDiscrepancy > 0 && styles.summaryDanger)}>
                {summary.totalDiscrepancy > 0 ? `¥${formatAmount(summary.totalDiscrepancy)}` : '无'}
              </Text>
            </View>
            <View className={styles.summaryRow}>
              <Text className={styles.summaryLabel}>欠费</Text>
              <Text className={classnames(styles.summaryValue, summary.totalOwed > 0 && styles.summaryDanger)}>
                ¥{formatAmount(summary.totalOwed)}
              </Text>
            </View>
            <View className={styles.summaryRow}>
              <Text className={styles.summaryLabel}>退款</Text>
              <Text className={styles.summaryValue}>¥{formatAmount(summary.totalRefund)}</Text>
            </View>
            <View className={styles.summaryRow}>
              <Text className={styles.summaryLabel}>预收款消耗</Text>
              <Text className={styles.summaryValue}>¥{formatAmount(summary.totalPrepaidConsumed)}</Text>
            </View>
          </View>
        )}

        {!summary && (
          <View className={styles.noDataHint}>
            <Text className={styles.noDataHintText}>该日期暂无账目数据，仍可提交交班确认</Text>
          </View>
        )}

        {submitted ? (
          <View className={styles.submittedCard}>
            <Text className={styles.submittedTitle}>交班已确认</Text>
            <View className={styles.submittedInfo}>
              <Text className={styles.submittedLabel}>提交时间</Text>
              <Text className={styles.submittedValue}>{existingHandover.submittedAt}</Text>
            </View>
            <View className={styles.submittedInfo}>
              <Text className={styles.submittedLabel}>提交人</Text>
              <Text className={styles.submittedValue}>{existingHandover.submittedBy}</Text>
            </View>
            {existingHandover.remark && (
              <View className={styles.submittedInfo}>
                <Text className={styles.submittedLabel}>备注</Text>
                <Text className={styles.submittedValue}>{existingHandover.remark}</Text>
              </View>
            )}
            <View className={styles.submittedChecks}>
              {existingHandover.checks.map((c) => (
                <Text
                  key={c.key}
                  className={classnames(styles.historyCheckTag, c.checked ? styles.checkDone : styles.checkUndone)}
                >
                  {c.checked ? '✓' : '✗'} {c.label}
                </Text>
              ))}
            </View>
            {canResubmit && (
              <View className={styles.resubmitBtn} onClick={handleResubmit}>
                <Text className={styles.resubmitBtnText}>修改后重新提交</Text>
              </View>
            )}
          </View>
        ) : (
          <>
            <View className={styles.checkCard}>
              <Text className={styles.checkTitle}>交班确认清单</Text>
              {checks.map((item) => (
                <CheckItem
                  key={item.key}
                  label={item.label}
                  checked={item.checked}
                  onChange={(checked) => toggleCheck(item.key, checked)}
                />
              ))}
            </View>

            <View className={styles.remarkCard}>
              <Text className={styles.remarkTitle}>备注</Text>
              <Textarea
                className={styles.remarkInput}
                placeholder="如有特殊情况请备注说明..."
                value={remark}
                onInput={(e) => setRemark(e.detail.value)}
                maxlength={200}
              />
            </View>
          </>
        )}

        {allHistory.length > 0 && (
          <View className={styles.historyCard}>
            <Text className={styles.historyTitle}>历史交班记录</Text>
            {allHistory.map((record: HandoverRecord) => (
              <View key={record.id} className={styles.historyItem}>
                <Text className={styles.historyDate}>{record.date}</Text>
                <Text className={styles.historyTime}>提交于 {record.submittedAt} · {record.submittedBy}</Text>
                {record.remark ? <Text className={styles.historyRemark}>备注：{record.remark}</Text> : null}
                <View className={styles.historyChecks}>
                  {record.checks.map((c) => (
                    <Text
                      key={c.key}
                      className={classnames(styles.historyCheckTag, c.checked ? styles.checkDone : styles.checkUndone)}
                    >
                      {c.checked ? '✓' : '✗'} {c.label}
                    </Text>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      {!submitted && (
        <View className={styles.bottomBar}>
          <View
            className={classnames(styles.submitBtn, !allChecked && styles.submitBtnDisabled)}
            onClick={handleSubmit}
          >
            <Text className={styles.submitBtnText}>
              {resubmitMode ? '重新提交复核' : allChecked ? '确认交班' : '请完成全部勾选'}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default HandoverPage;
