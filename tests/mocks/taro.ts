export const mockRequest = jest.fn()
export const mockShowToast = jest.fn()
export const mockNavigateTo = jest.fn()
export const mockNavigateBack = jest.fn()
export const mockGetStorageSync = jest.fn()
export const mockSetStorageSync = jest.fn()

const Taro = {
  request: mockRequest,
  showToast: mockShowToast,
  navigateTo: mockNavigateTo,
  navigateBack: mockNavigateBack,
  getStorageSync: mockGetStorageSync,
  setStorageSync: mockSetStorageSync,
}

export default Taro
