import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import { UserForm } from '@/components/users/UserForm'
import type { UserFormValues } from '@/types/user'

describe('UserForm', () => {
  it('shows schema errors and blocks an invalid submission', async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined)
    render(<UserForm submitLabel="创建用户" onSubmit={onSubmit} onCancel={jest.fn()} />)

    fireEvent.click(screen.getByText('创建用户'))

    expect(await screen.findByText('请输入姓名')).toBeInTheDocument()
    expect(screen.getByText('请选择性别')).toBeInTheDocument()
    expect(screen.getByText('请选择有效的生日')).toBeInTheDocument()
    expect(screen.getByText('请输入电话')).toBeInTheDocument()
    expect(screen.getByText('请输入 Email')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits all six trimmed and selected values', async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined)
    render(<UserForm submitLabel="创建用户" onSubmit={onSubmit} onCancel={jest.fn()} />)

    fireEvent.input(screen.getByPlaceholderText('请输入姓名'), {
      target: { value: '  张三  ' },
    })
    fireEvent.input(screen.getByPlaceholderText('https://example.com/avatar.png'), {
      target: { value: '  https://example.com/zhangsan.png  ' },
    })
    fireEvent.click(screen.getByText('男', { exact: true }))
    fireEvent.change(screen.getByLabelText('生日选择器'), {
      target: { value: '1995-06-18' },
    })
    fireEvent.input(screen.getByPlaceholderText('请输入手机号或电话号码'), {
      target: { value: '13800138000' },
    })
    fireEvent.input(screen.getByPlaceholderText('name@example.com'), {
      target: { value: '  zhangsan@example.com  ' },
    })
    fireEvent.click(screen.getByText('创建用户'))

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        name: '张三',
        avatar: 'https://example.com/zhangsan.png',
        gender: 'male',
        birthday: '1995-06-18',
        phone: '13800138000',
        email: 'zhangsan@example.com',
      }),
    )
  })

  it('backfills every editable field for an existing user', () => {
    const initialValues: UserFormValues = {
      name: '李四',
      avatar: 'https://example.com/lisi.png',
      gender: 'female',
      birthday: '1992-03-15',
      phone: '13900139000',
      email: 'lisi@example.com',
    }
    render(
      <UserForm
        initialValues={initialValues}
        submitLabel="保存修改"
        onSubmit={jest.fn()}
        onCancel={jest.fn()}
      />,
    )

    expect(screen.getByDisplayValue('李四')).toBeInTheDocument()
    expect(screen.getByDisplayValue('https://example.com/lisi.png')).toBeInTheDocument()
    expect(screen.getByDisplayValue('1992-03-15')).toBeInTheDocument()
    expect(screen.getByDisplayValue('13900139000')).toBeInTheDocument()
    expect(screen.getByDisplayValue('lisi@example.com')).toBeInTheDocument()
    expect(screen.getByText('女', { exact: true }).parentElement).toHaveClass('selected')
  })
})
