import { userSchema } from '@/schemas/userSchema'

const validUser = {
  name: '张三',
  avatar: 'https://example.com/avatar.png',
  gender: 'male',
  birthday: '1995-06-18',
  phone: '13800138000',
  email: 'zhangsan@example.com',
} as const

describe('userSchema', () => {
  it('trims valid input and accepts a one-character name', () => {
    const result = userSchema.parse({
      ...validUser,
      name: '  张  ',
      avatar: '  https://example.com/avatar.png  ',
      phone: '  13800138000  ',
      email: '  zhangsan@example.com  ',
    })

    expect(result).toEqual({ ...validUser, name: '张' })
  })

  it('accepts an empty avatar and a landline telephone number', () => {
    const result = userSchema.parse({ ...validUser, avatar: '', phone: '010-12345678' })
    expect(result.avatar).toBe('')
    expect(result.phone).toBe('010-12345678')
  })

  it.each([
    ['name', '   '],
    ['avatar', 'not-a-url'],
    ['gender', 'unknown'],
    ['gender', 'other'],
    ['birthday', '2023-02-29'],
    ['birthday', '2999-01-01'],
    ['phone', '123456'],
    ['email', 'invalid-email'],
  ])('rejects invalid %s', (field, value) => {
    expect(userSchema.safeParse({ ...validUser, [field]: value }).success).toBe(false)
  })
})
