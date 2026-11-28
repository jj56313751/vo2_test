import { Image, Text, View } from '@tarojs/components'

import emailIcon from '@/assets/icons/email.png'
import femaleIcon from '@/assets/icons/gender-female.png'
import maleIcon from '@/assets/icons/gender-male.png'
import unknownIcon from '@/assets/icons/gender-unknown.png'
import phoneIcon from '@/assets/icons/phone.png'
import { Card } from '@/components/ui/Card'
import { UserAvatar } from '@/components/users/UserAvatar'
import type { UserRecord } from '@/types/user'

import styles from './UserCard.module.scss'

const GENDER_META = {
  male: { label: '男', icon: maleIcon },
  female: { label: '女', icon: femaleIcon },
  unknown: { label: '未知', icon: unknownIcon },
} as const

interface UserCardProps {
  user: UserRecord
  onClick: () => void
}

export function UserCard({ user, onClick }: UserCardProps) {
  const gender = GENDER_META[user.gender]

  return (
    <Card onClick={onClick}>
      <View className={styles.header}>
        <UserAvatar src={user.avatar} />
        <View className={styles.nameGroup}>
          <Text className={styles.name}>{user.name}</Text>
          <View className={styles.gender}>
            <Image className={styles.icon} src={gender.icon} />
            <Text className={styles.genderText}>性别：{gender.label}</Text>
          </View>
        </View>
      </View>
      <View className={styles.details}>
        <Text className={styles.birthday}>生日：{user.birthday}</Text>
        <View className={styles.contactRow}>
          <Image className={styles.icon} src={phoneIcon} />
          <Text className={styles.contactText}>电话：{user.phone}</Text>
        </View>
        <View className={styles.contactRow}>
          <Image className={styles.icon} src={emailIcon} />
          <Text className={styles.contactText}>Email：{user.email}</Text>
        </View>
      </View>
    </Card>
  )
}
