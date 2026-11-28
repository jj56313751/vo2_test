function pad(value: number): string {
  return String(value).padStart(2, '0')
}

export function getTodayDate(): string {
  const today = new Date()
  return `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`
}
