import { zodResolver } from '@hookform/resolvers/zod'
import { View } from '@tarojs/components'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'

import { ErrorMessage } from '@/components/feedback/ErrorMessage'
import { AvatarField } from '@/components/form/AvatarField'
import { BirthdayPicker } from '@/components/form/BirthdayPicker'
import { FormInput } from '@/components/form/FormInput'
import { GenderRadio } from '@/components/form/GenderRadio'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { defaultUserFormValues, userSchema } from '@/schemas/userSchema'
import { ApiError, getErrorMessage } from '@/services/http'
import type { UserFormValues } from '@/types/user'

import styles from './UserForm.module.scss'

interface UserFormProps {
  initialValues?: UserFormValues
  submitLabel: string
  onSubmit: (values: UserFormValues) => Promise<void>
  onCancel: () => void
}

const FORM_FIELDS: Array<keyof UserFormValues> = [
  'name',
  'avatar',
  'gender',
  'birthday',
  'phone',
  'email',
]

export function UserForm({ initialValues, submitLabel, onSubmit, onCancel }: UserFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(null)
  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: initialValues ?? defaultUserFormValues,
    mode: 'onBlur',
    reValidateMode: 'onChange',
  })

  useEffect(() => {
    if (initialValues) reset(initialValues)
  }, [initialValues, reset])

  const submit = handleSubmit(async (values) => {
    setSubmitError(null)
    try {
      await onSubmit(values)
    } catch (error) {
      let hasFieldErrors = false
      if (error instanceof ApiError) {
        for (const field of FORM_FIELDS) {
          const message = error.details?.[field]?.[0]
          if (message) {
            setError(field, { type: 'server', message })
            hasFieldErrors = true
          }
        }
      }
      setSubmitError(hasFieldErrors ? '请检查标记的字段后重试。' : getErrorMessage(error))
    }
  })

  return (
    <Card className={styles.form}>
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <FormInput
            label="姓名 *"
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            error={errors.name?.message}
            placeholder="请输入姓名"
            maxLength={30}
          />
        )}
      />
      <Controller
        control={control}
        name="avatar"
        render={({ field }) => (
          <AvatarField
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            error={errors.avatar?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="gender"
        render={({ field }) => (
          <GenderRadio
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            error={errors.gender?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="birthday"
        render={({ field }) => (
          <BirthdayPicker
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            error={errors.birthday?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="phone"
        render={({ field }) => (
          <FormInput
            label="电话 *"
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            error={errors.phone?.message}
            placeholder="请输入手机号或电话号码"
            type="number"
            maxLength={20}
          />
        )}
      />
      <Controller
        control={control}
        name="email"
        render={({ field }) => (
          <FormInput
            label="Email *"
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            error={errors.email?.message}
            placeholder="name@example.com"
            maxLength={100}
          />
        )}
      />
      {submitError && <ErrorMessage title="提交失败" message={submitError} compact />}
      <View className={styles.actions}>
        <Button variant="secondary" disabled={isSubmitting} onClick={onCancel}>
          取消
        </Button>
        <Button loading={isSubmitting} onClick={() => void submit()}>
          {submitLabel}
        </Button>
      </View>
    </Card>
  )
}
