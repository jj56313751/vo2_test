import { z } from 'zod'

import { USER_GENDERS, type UserFormValues } from '@/types/user'
import { getTodayDate } from '@/utils/format'

const PHONE_PATTERN = /^(?:1[3-9]\d{9}|0\d{2,3}-?\d{7,8}(?:-\d{1,6})?)$/
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

function isValidDate(value: string): boolean {
  const match = DATE_PATTERN.exec(value)
  if (!match) return false
  const [, yearText, monthText, dayText] = match
  const year = Number(yearText)
  const month = Number(monthText)
  const day = Number(dayText)
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  )
}

export const userSchema = z.object({
  name: z
    .string({ required_error: '请输入姓名' })
    .trim()
    .min(1, '请输入姓名')
    .max(30, '姓名不能超过 30 个字符'),
  avatar: z
    .string()
    .trim()
    .max(500, '头像地址不能超过 500 个字符')
    .url('请输入有效的头像 URL')
    .or(z.literal('')),
  gender: z
    .enum(USER_GENDERS, {
      required_error: '请选择性别',
      invalid_type_error: '请选择有效性别',
    })
    .refine((gender) => gender !== 'unknown', '请选择性别'),
  birthday: z
    .string({ required_error: '请选择生日' })
    .refine(isValidDate, '请选择有效的生日')
    .refine((value) => value <= getTodayDate(), '生日不能晚于今天'),
  phone: z
    .string({ required_error: '请输入电话' })
    .trim()
    .min(1, '请输入电话')
    .regex(PHONE_PATTERN, '请输入有效的手机号或电话号码'),
  email: z
    .string({ required_error: '请输入 Email' })
    .trim()
    .min(1, '请输入 Email')
    .max(100, 'Email 不能超过 100 个字符')
    .email('请输入有效的 Email 地址'),
})

export const defaultUserFormValues: UserFormValues = {
  name: '',
  avatar: '',
  gender: 'unknown',
  birthday: '',
  phone: '',
  email: '',
}
