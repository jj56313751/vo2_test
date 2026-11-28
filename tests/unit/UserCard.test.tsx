import { fireEvent, render, screen } from '@testing-library/react'

import { UserCard } from '@/components/users/UserCard'
import type { UserRecord } from '@/types/user'

const user: UserRecord = {
  id: 'usr_001',
  name: '张三',
  avatar: '',
  gender: 'male',
  birthday: '1995-06-18',
  phone: '13800138000',
  email: 'zhangsan@example.com',
}

describe('UserCard', () => {
  it('renders the six-field profile and all card icons', () => {
    const onClick = jest.fn()
    const { container } = render(<UserCard user={user} onClick={onClick} />)

    expect(screen.getByText('张三')).toBeInTheDocument()
    expect(screen.getByText('性别：男')).toBeInTheDocument()
    expect(screen.getByText('生日：1995-06-18')).toBeInTheDocument()
    expect(screen.getByText('电话：13800138000')).toBeInTheDocument()
    expect(screen.getByText('Email：zhangsan@example.com')).toBeInTheDocument()
    expect(container.querySelectorAll('img')).toHaveLength(4)

    fireEvent.click(screen.getByText('张三'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('uses the default avatar for a missing or broken image', () => {
    const { container, rerender } = render(<UserCard user={user} onClick={jest.fn()} />)
    const avatar = container.querySelector('img')
    expect(avatar).toHaveAttribute('src', 'test-file-stub')

    rerender(
      <UserCard user={{ ...user, avatar: 'https://example.com/broken.png' }} onClick={jest.fn()} />,
    )
    const remoteAvatar = container.querySelector('img')
    expect(remoteAvatar).toHaveAttribute('src', 'https://example.com/broken.png')
    if (!remoteAvatar) throw new Error('Avatar not rendered')
    fireEvent.error(remoteAvatar)
    expect(container.querySelector('img')).toHaveAttribute('src', 'test-file-stub')
  })
})
