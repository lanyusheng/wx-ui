// 模拟录音服务
export const mockRecordService = {
  mediaRecorder: null as MediaRecorder | null,
  chunks: [] as Blob[],

  async startRecording(): Promise<void> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      this.mediaRecorder = new MediaRecorder(stream)
      this.chunks = []

      this.mediaRecorder.ondataavailable = (e) => {
        this.chunks.push(e.data)
      }

      this.mediaRecorder.start()
    } catch (error) {
      console.error('录音失败:', error)
      throw error
    }
  },

  async stopRecording(): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder) {
        reject(new Error('录音未开始'))
        return
      }

      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.chunks, { type: 'audio/webm' })
        const url = URL.createObjectURL(blob)
        resolve(url)
      }

      this.mediaRecorder.stop()
      this.mediaRecorder.stream.getTracks().forEach(track => track.stop())
    })
  }
} 