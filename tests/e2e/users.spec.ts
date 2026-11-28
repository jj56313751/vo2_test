import { expect, test } from '@playwright/test'

test('creates, finds, edits and deletes a user through the H5 UI', async ({ page }) => {
  const suffix = Date.now()
  const name = `E2E用户${suffix}`
  const updatedName = `${name}已更新`
  const email = `e2e-${suffix}@example.com`

  await page.goto('/')
  await page.getByText('新增用户', { exact: true }).click()
  await page.getByPlaceholder('请输入姓名').fill(name)
  await page.getByText('男', { exact: true }).click()
  await page.getByText('请选择生日', { exact: true }).click()
  await page.getByText('确定', { exact: true }).click()
  await page.getByPlaceholder('请输入手机号或电话号码').fill('13800138000')
  await page.getByPlaceholder('name@example.com').fill(email)
  await page.getByText('创建用户', { exact: true }).click()

  await page.getByPlaceholder('搜索姓名、邮箱或手机号').fill(email)
  await expect(page.getByText(name, { exact: true })).toBeVisible()
  await expect(page.getByText('性别：男', { exact: true })).toBeVisible()
  await expect(page.getByText(/^生日：\d{4}-\d{2}-\d{2}$/)).toBeVisible()
  await expect(page.getByText('电话：13800138000', { exact: true })).toBeVisible()
  await expect(page.getByText(`Email：${email}`, { exact: true })).toBeVisible()

  await page.getByText(name, { exact: true }).click()
  await expect(page.getByText('Email', { exact: true })).toBeVisible()
  await page.getByText('编辑用户', { exact: true }).click()
  await expect(page.getByPlaceholder('请输入姓名')).toHaveValue(name)
  await page.getByPlaceholder('请输入姓名').fill(updatedName)
  await page.getByText('保存修改', { exact: true }).click()

  await expect(page.getByText(updatedName, { exact: true })).toBeVisible()
  await page.getByText(updatedName, { exact: true }).click()
  await page.getByText('删除用户', { exact: true }).click()
  await expect(page.getByText('确认删除用户？', { exact: true })).toBeVisible()
  await page.getByText('确认删除', { exact: true }).click()
  await expect(page.getByText('没有匹配的用户', { exact: true })).toBeVisible()
})

test('blocks an empty create form', async ({ page }) => {
  await page.goto('/')
  await page.getByText('新增用户', { exact: true }).click()
  await page.getByText('创建用户', { exact: true }).click()

  await expect(page.getByText('请输入姓名', { exact: true })).toBeVisible()
  await expect(page.getByText('请选择性别', { exact: true })).toBeVisible()
  await expect(page.getByText('请选择有效的生日', { exact: true })).toBeVisible()
  await expect(page.getByText('请输入电话', { exact: true })).toBeVisible()
  await expect(page.getByText('请输入 Email', { exact: true })).toBeVisible()
})
