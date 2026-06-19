import React, { useState, useMemo } from 'react';
import { View, Text, Textarea } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import dayjs from 'dayjs';
import { useAppStore } from '@/store/useStore';
import { storeList, dailySummaryData } from '@/data/daily';
import { handoverHistory } from '@/data/handover';
import CheckItem from '@/components/CheckItem';
import type { HandoverCheckItem, HandoverRecord } from '@/types/dental';
import styles from './index.module.scss';

const formatAmount = (val: number): string => {
  return val.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
};

const HandoverPage = () => {
  const { selectedStoreId } = useAppStore();
  const [checks, setChecks] = useState<HandoverCheckItem[]>([
    { key: 'cash_in_bag', label: '现金已入袋', checked: false },
    { key: 'pos_photoed', label: 'POS小票已拍照', checked: false },
    { key: 'debt_handed', label: '欠费名单已交接', checked: false },
  ]);
  const [remark, setRemark] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const storeName = storeList.find((s) => s.storeId === selectedStoreId)?.storeName || '';
  const summary = dailySummaryData[selectedStoreId] || dailySummaryData['store_001'];
  const history = handoverHistory[selectedStoreId] || [];

  const allChecked = useMemo(() => checks.every((c) => c.checked), [checks]);

  const toggleCheck = (key: string, checked: boolean) => {
    setChecks((prev) => prev.map((c) => (c.key === key ? { ...c, checked } : c)));
  };

  const handleSubmit = () => {
    if (!allChecked || submitted) return;

    setSubmitted(true);
    console.info('[Handover] Submit:', { storeId: selectedStoreId, checks, remark });

    Taro.showToast({
      title: '交班确认成功',
      icon: 'success',
      duration: 2000,
    });
  };

  return (
    <View className={styles.page}>
      <View className={styles.topBar}>
        <View className={styles.storeInfo}>
          <Text className={styles.storeName}>{storeName}</Text>
          <Text className={styles.dateInfo}>{dayjs().format('YYYY年MM月DD日')} 交班确认</Text>
        </View>
        <View className={classnames(styles.statusBadge, submitted ? styles.statusDone : styles.statusPending)}>
          <Text className={classnames(styles.statusText, submitted ? styles.statusDoneText : styles.statusPendingText)}>
            {submitted ? '已交班' : '待确认'}
          </Text>
        </View>
      </View>

      <View className={styles.content}>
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

        {history.length > 0 && (
          <View className={styles.historyCard}>
            <Text className={styles.historyTitle}>历史交班记录</Text>
            {history.map((record: HandoverRecord) => (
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

      <View className={styles.bottomBar}>
        <View
          className={classnames(styles.submitBtn, (!allChecked || submitted) && styles.submitBtnDisabled)}
          onClick={handleSubmit}
        >
          <Text className={styles.submitBtnText}>
            {submitted ? '已确认交班' : allChecked ? '确认交班' : '请完成全部勾选'}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default HandoverPage;
