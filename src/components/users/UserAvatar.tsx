import { Image } from '@tarojs/components'
import { useEffect, useState } from 'react'

import defaultAvatar from '@/assets/icons/default-avatar.png'

import styles from './UserAvatar.module.scss'

interface UserAvatarProps {
  src: string
}

export function UserAvatar({ src }: UserAvatarProps) {
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    setHasError(false)
  }, [src])

  return (
    <Image
      className={styles.avatar}
      mode="aspectFill"
      src={src && !hasError ? src : defaultAvatar}
      onError={() => setHasError(true)}
    />
  )
}
