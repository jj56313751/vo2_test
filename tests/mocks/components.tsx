import {
  createElement,
  type ChangeEvent,
  type FormEvent,
  type PropsWithChildren,
  type ReactNode,
} from 'react'

function component(tag: string) {
  return function TaroMockComponent({
    children,
    ...props
  }: PropsWithChildren<Record<string, unknown>>) {
    return createElement(tag, props, children)
  }
}

interface MockInputProps {
  value?: string
  className?: string
  placeholder?: string
  placeholderClass?: string
  maxlength?: number
  type?: string
  onInput?: (event: { detail: { value: string } }) => void
  onBlur?: () => void
}

export const View = component('div')
export const Text = component('span')
interface MockButtonProps {
  children?: ReactNode
  className?: string
  disabled?: boolean
  loading?: boolean
  onClick?: () => void
}
export function Button({ children, loading, ...props }: MockButtonProps) {
  void loading
  return createElement('button', props, children)
}
export function Input({ onInput, maxlength, placeholderClass, ...props }: MockInputProps) {
  void placeholderClass
  return createElement('input', {
    ...props,
    maxLength: maxlength,
    onInput: (event: FormEvent<HTMLInputElement>) =>
      onInput?.({ detail: { value: event.currentTarget.value } }),
  })
}
interface MockImageProps {
  src: string
  className?: string
  mode?: string
  onError?: () => void
}

export function Image({ src, className, onError }: MockImageProps) {
  return createElement('img', { src, className, onError, alt: '' })
}

interface MockPickerProps {
  children?: ReactNode
  mode?: string
  value?: string | number
  onChange?: (event: { detail: { value: string } }) => void
  onCancel?: () => void
}

export function Picker({ children, mode, value, onChange, onCancel }: MockPickerProps) {
  return createElement(
    'div',
    null,
    children,
    mode === 'date'
      ? createElement('input', {
          'aria-label': '生日选择器',
          type: 'date',
          value: String(value ?? ''),
          onChange: (event: ChangeEvent<HTMLInputElement>) =>
            onChange?.({ detail: { value: event.currentTarget.value } }),
          onBlur: onCancel,
        })
      : null,
  )
}
export const Form = component('form')
export const ScrollView = component('div')
