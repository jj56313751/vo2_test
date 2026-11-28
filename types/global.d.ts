/// <reference types="@tarojs/taro" />

declare const API_BASE_URL: string

declare module '*.scss' {
  const classes: { readonly [key: string]: string }
  export default classes
}

declare module '*.png'
declare module '*.gif'
declare module '*.jpg'
declare module '*.jpeg'
declare module '*.svg'

declare namespace NodeJS {
  interface ProcessEnv {
    readonly NODE_ENV: 'development' | 'production' | 'test'
    readonly TARO_ENV: 'weapp' | 'h5'
    readonly TARO_APP_API_BASE_URL?: string
  }
}
