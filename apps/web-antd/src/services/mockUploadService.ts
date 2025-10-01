// 模拟文件上传服务
export const mockUploadService = {
  // 模拟图片上传
  async uploadImage(file: File): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 1000))
    return URL.createObjectURL(file)
  },

  // 模拟视频上传
  async uploadVideo(file: File): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 2000))
    return URL.createObjectURL(file)
  },

  // 模拟音频上传
  async uploadAudio(file: File | Blob): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 1000))
    return URL.createObjectURL(file)
  }
} 