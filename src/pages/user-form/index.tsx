import { Text, View } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { useCallback, useEffect, useState } from 'react'

import { ErrorMessage } from '@/components/feedback/ErrorMessage'
import { Loading } from '@/components/feedback/Loading'
import { UserForm } from '@/components/users/UserForm'
import { getErrorMessage } from '@/services/http'
import { useThemeStore } from '@/store/themeStore'
import { useUserStore } from '@/store/userStore'
import type { UserFormValues } from '@/types/user'

import styles from './index.module.scss'

export default function UserFormPage() {
  const theme = useThemeStore((state) => state.theme)
  const { params } = useRouter()
  const id = params.id
  const isEdit = Boolean(id)
  const { fetchUserDetail, createUser, updateUser } = useUserStore()
  const [initialValues, setInitialValues] = useState<UserFormValues>()
  const [loading, setLoading] = useState(isEdit)
  const [loadError, setLoadError] = useState<string | null>(null)

  const loadUser = useCallback(async () => {
    if (!id) return
    setLoading(true)
    setLoadError(null)
    try {
      const user = await fetchUserDetail(id)
      setInitialValues({
        name: user.name,
        avatar: user.avatar,
        gender: user.gender,
        birthday: user.birthday,
        phone: user.phone,
        email: user.email,
      })
    } catch (error) {
      setLoadError(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }, [fetchUserDetail, id])

  useEffect(() => {
    void Taro.setNavigationBarTitle({ title: isEdit ? '编辑用户' : '新增用户' })
    if (isEdit) void loadUser()
  }, [isEdit, loadUser])

  const handleSubmit = async (values: UserFormValues) => {
    if (id) {
      await updateUser(id, values)
    } else {
      await createUser(values)
    }
    Taro.showToast({ title: isEdit ? '用户已更新' : '用户已创建', icon: 'success' })
    void Taro.navigateBack()
  }

  return (
    <View className={`app-theme ${theme === 'dark' ? 'app-theme--dark' : ''} ${styles.page}`}>
      <View className={styles.heading}>
        <Text className={styles.title}>{isEdit ? '编辑用户' : '新增用户'}</Text>
        <Text className={styles.description}>
          {isEdit
            ? '修改资料后保存，目录与详情会同步刷新。'
            : '填写成员资料，带错误提示的字段需要修正后才能提交。'}
        </Text>
      </View>
      {loading && !initialValues ? (
        <Loading text="正在加载用户资料…" />
      ) : loadError && !initialValues ? (
        <ErrorMessage message={loadError} onRetry={() => void loadUser()} />
      ) : (
        <>
          {loadError && (
            <ErrorMessage message={loadError} onRetry={() => void loadUser()} compact />
          )}
          <UserForm
            initialValues={initialValues}
            submitLabel={isEdit ? '保存修改' : '创建用户'}
            onSubmit={handleSubmit}
            onCancel={() => void Taro.navigateBack()}
          />
        </>
      )}
    </View>
  )
}
