import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

interface CheckItemProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const CheckItem: React.FC<CheckItemProps> = ({ label, checked, onChange }) => {
  return (
    <View className={styles.item} onClick={() => onChange(!checked)}>
      <View className={classnames(styles.checkbox, checked && styles.checked)}>
        {checked && <Text className={styles.checkmark}>✓</Text>}
      </View>
      <Text className={classnames(styles.label, checked && styles.labelChecked)}>{label}</Text>
    </View>
  );
};

export default CheckItem;
