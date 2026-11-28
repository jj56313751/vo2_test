import { fireEvent, render, screen } from '@testing-library/react'

import { LoadMore } from '@/components/users/LoadMore'

describe('LoadMore', () => {
  it('shows loading, more and finished states', () => {
    const { rerender } = render(<LoadMore hasMore loading error={null} onRetry={jest.fn()} />)
    expect(screen.getByText('加载中…')).toBeInTheDocument()

    rerender(<LoadMore hasMore loading={false} error={null} onRetry={jest.fn()} />)
    expect(screen.getByText('上拉加载更多')).toBeInTheDocument()

    rerender(<LoadMore hasMore={false} loading={false} error={null} onRetry={jest.fn()} />)
    expect(screen.getByText('没有更多了')).toBeInTheDocument()
  })

  it('keeps a retry action available after an append failure', () => {
    const onRetry = jest.fn()
    render(<LoadMore hasMore loading={false} error="网络连接失败" onRetry={onRetry} />)

    fireEvent.click(screen.getByText('加载失败，点击重试'))
    expect(onRetry).toHaveBeenCalledTimes(1)
    expect(screen.getByText('网络连接失败')).toBeInTheDocument()
  })
})
