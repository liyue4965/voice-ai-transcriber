import { useState } from 'react'
import { Mic, FileAudio, Link, Cloud, Upload, X, Copy, Download, Check, Loader2 } from 'lucide-react'

// 类型定义
type UploadMode = 'record' | 'local' | 'link' | 'cloud' | null

interface TranscriptionResult {
  id: string
  fileName: string
  text: string
  duration: number
  timestamp: Date
}

function App() {
  const [mode, setMode] = useState<UploadMode>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [isLinkValidating, setIsLinkValidating] = useState(false)
  const [linkError, setLinkError] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [currentResult, setCurrentResult] = useState<TranscriptionResult | null>(null)
  const [copied, setCopied] = useState(false)

  // 录音相关
  let mediaRecorder: MediaRecorder | null = null
  let audioChunks: Blob[] = []

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaRecorder = new MediaRecorder(stream)
      audioChunks = []

      mediaRecorder.ondataavailable = (event) => {
        audioChunks.push(event.data)
      }

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' })
        await processAudio(audioBlob, '录音文件')
        stream.getTracks().forEach(track => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
      
      // 计时器
      const timer = setInterval(() => {
        setRecordingTime(prev => prev + 1)
      }, 1000)

      // 保存timer引用以便停止
      ;(window as any).recordingTimer = timer
    } catch (error) {
      console.error('录音失败:', error)
      alert('无法访问麦克风，请检查权限设置')
    }
  }

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop()
      setIsRecording(false)
      clearInterval((window as any).recordingTimer)
      setRecordingTime(0)
    }
  }

  // 处理音频文件
  const processAudio = async (_file: Blob | File, fileName: string) => {
    setIsProcessing(true)
    
    // 模拟识别过程（实际需要调用后端API）
    setTimeout(() => {
      const mockResult: TranscriptionResult = {
        id: Date.now().toString(),
        fileName: fileName,
        text: generateMockTranscript(fileName),
        duration: recordingTime || 30,
        timestamp: new Date()
      }
      setCurrentResult(mockResult)
      setIsProcessing(false)
    }, 2000)
  }

  // 生成模拟转写结果
  const generateMockTranscript = (fileName: string): string => {
    return `这是"${fileName}"的转写结果。

本应用目前处于演示模式，使用模拟数据进行展示。

在实际使用中，这里将显示从音频/视频中识别的文字内容。

支持的场景包括：
- 会议录音转写
- 访谈内容整理
- 视频字幕提取
- 音频文件转文字

如需接入真实语音识别服务，请配置后端API。

当前支持的上传方式：
1. 🎙️ 录音上传 - 直接录音
2. 📁 本地上传 - 选择文件
3. 🔗 链接识别 - 输入URL
4. ☁️ 网盘上传 - 导入云端文件`
  }

  // 文件上传处理
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      const file = files[0]
      processAudio(file, file.name)
    }
  }

  // 拖拽处理
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = () => {
    setDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      const file = files[0]
      processAudio(file, file.name)
    }
  }

  // 链接验证
  const validateLink = async () => {
    if (!linkUrl) {
      setLinkError('请输入有效的链接')
      return
    }

    setIsLinkValidating(true)
    setLinkError('')

    // 模拟链接验证
    setTimeout(() => {
      const fileName = linkUrl.split('/').pop() || '链接文件'
      processAudio(new Blob([]), fileName)
      setIsLinkValidating(false)
      setLinkUrl('')
      setMode(null)
    }, 1500)
  }

  // 复制结果
  const copyResult = () => {
    if (currentResult) {
      navigator.clipboard.writeText(currentResult.text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  // 下载结果
  const downloadResult = () => {
    if (currentResult) {
      const blob = new Blob([currentResult.text], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${currentResult.fileName}_转写.txt`
      a.click()
      URL.revokeObjectURL(url)
    }
  }

  // 格式化时间
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700/50">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center">
              <Mic className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Voice AI Transcriber</h1>
              <p className="text-sm text-slate-400">智能语音转文字</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* 上传方式选择 */}
        {!currentResult && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-white mb-4">选择上传方式</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* 录音上传 */}
              <button
                onClick={() => setMode('record')}
                className="group p-6 bg-slate-800/50 border border-slate-700/50 rounded-2xl hover:border-primary/50 hover:bg-slate-800 transition-all duration-300 hover:scale-[1.02]"
              >
                <div className="w-14 h-14 mx-auto mb-4 bg-gradient-to-br from-primary to-primary/50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Mic className="w-7 h-7 text-white" />
                </div>
                <h3 className="font-semibold text-white mb-1">录音上传</h3>
                <p className="text-sm text-slate-400">实时录音并转写</p>
              </button>

              {/* 本地上传 */}
              <button
                onClick={() => setMode('local')}
                className="group p-6 bg-slate-800/50 border border-slate-700/50 rounded-2xl hover:border-secondary/50 hover:bg-slate-800 transition-all duration-300 hover:scale-[1.02]"
              >
                <div className="w-14 h-14 mx-auto mb-4 bg-gradient-to-br from-secondary to-secondary/50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <FileAudio className="w-7 h-7 text-white" />
                </div>
                <h3 className="font-semibold text-white mb-1">本地上传</h3>
                <p className="text-sm text-slate-400">选择本地音视频文件</p>
              </button>

              {/* 链接识别 */}
              <button
                onClick={() => setMode('link')}
                className="group p-6 bg-slate-800/50 border border-slate-700/50 rounded-2xl hover:border-accent/50 hover:bg-slate-800 transition-all duration-300 hover:scale-[1.02]"
              >
                <div className="w-14 h-14 mx-auto mb-4 bg-gradient-to-br from-accent to-accent/50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Link className="w-7 h-7 text-white" />
                </div>
                <h3 className="font-semibold text-white mb-1">链接识别</h3>
                <p className="text-sm text-slate-400">输入URL在线识别</p>
              </button>

              {/* 网盘上传 */}
              <button
                onClick={() => setMode('cloud')}
                className="group p-6 bg-slate-800/50 border border-slate-700/50 rounded-2xl hover:border-amber-500/50 hover:bg-slate-800 transition-all duration-300 hover:scale-[1.02]"
              >
                <div className="w-14 h-14 mx-auto mb-4 bg-gradient-to-br from-amber-500 to-amber-500/50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Cloud className="w-7 h-7 text-white" />
                </div>
                <h3 className="font-semibold text-white mb-1">网盘上传</h3>
                <p className="text-sm text-slate-400">从云端导入文件</p>
              </button>
            </div>
          </div>
        )}

        {/* 处理中状态 */}
        {isProcessing && (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="w-16 h-16 text-primary animate-spin mb-4" />
            <p className="text-lg text-white font-medium">正在识别中...</p>
            <p className="text-sm text-slate-400 mt-2">请稍候</p>
          </div>
        )}

        {/* 录音模式 */}
        {mode === 'record' && !isProcessing && (
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-8">
            <div className="text-center">
              <div className={`w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center transition-all ${
                isRecording 
                  ? 'bg-red-500 animate-pulse-glow' 
                  : 'bg-gradient-to-br from-primary to-secondary'
              }`}>
                <Mic className={`w-10 h-10 text-white ${isRecording ? 'animate-pulse' : ''}`} />
              </div>
              
              <p className="text-2xl font-mono text-white mb-4">
                {formatTime(recordingTime)}
              </p>

              {isRecording ? (
                <div className="flex items-center justify-center gap-4 mb-6">
                  <div className="audio-wave flex items-end gap-1 h-8">
                    <div className="bar w-1 bg-red-500 rounded-full"></div>
                    <div className="bar w-1 bg-red-500 rounded-full"></div>
                    <div className="bar w-1 bg-red-500 rounded-full"></div>
                    <div className="bar w-1 bg-red-500 rounded-full"></div>
                    <div className="bar w-1 bg-red-500 rounded-full"></div>
                  </div>
                </div>
              ) : (
                <p className="text-slate-400 mb-6">点击按钮开始录音</p>
              )}

              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`px-8 py-3 rounded-full font-medium transition-all ${
                    isRecording
                      ? 'bg-red-500 hover:bg-red-600 text-white'
                      : 'bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-white'
                  }`}
                >
                  {isRecording ? '停止录音' : '开始录音'}
                </button>
                <button
                  onClick={() => setMode(null)}
                  className="px-6 py-3 rounded-full border border-slate-600 text-slate-300 hover:bg-slate-700/50 transition-all"
                >
                  取消
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 本地上传模式 */}
        {mode === 'local' && !isProcessing && (
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-8">
            <div
              className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all ${
                dragOver 
                  ? 'border-primary bg-primary/10' 
                  : 'border-slate-600 hover:border-slate-500'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <Upload className="w-16 h-16 mx-auto mb-4 text-slate-500" />
              <p className="text-lg text-white mb-2">拖拽文件到此处上传</p>
              <p className="text-sm text-slate-400 mb-4">支持 MP3, WAV, M4A, MP4, MOV, AVI, WEBM</p>
              <label className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-secondary text-white rounded-full cursor-pointer hover:opacity-90 transition-all">
                <FileAudio className="w-5 h-5" />
                选择文件
                <input
                  type="file"
                  accept="audio/*,video/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>
            </div>
            <button
              onClick={() => setMode(null)}
              className="mt-4 w-full py-3 rounded-full border border-slate-600 text-slate-300 hover:bg-slate-700/50 transition-all"
            >
              取消
            </button>
          </div>
        )}

        {/* 链接模式 */}
        {mode === 'link' && !isProcessing && (
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-8">
            <h3 className="text-lg font-semibold text-white mb-4">输入音视频链接</h3>
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://example.com/audio.mp3"
              className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-primary mb-4"
            />
            {linkError && (
              <p className="text-red-400 text-sm mb-4">{linkError}</p>
            )}
            <div className="flex items-center gap-4">
              <button
                onClick={validateLink}
                disabled={isLinkValidating}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-accent to-emerald-600 text-white rounded-full font-medium hover:opacity-90 transition-all disabled:opacity-50"
              >
                {isLinkValidating ? '验证中...' : '开始识别'}
              </button>
              <button
                onClick={() => setMode(null)}
                className="px-6 py-3 rounded-full border border-slate-600 text-slate-300 hover:bg-slate-700/50 transition-all"
              >
                取消
              </button>
            </div>
          </div>
        )}

        {/* 网盘模式 */}
        {mode === 'cloud' && !isProcessing && (
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-8">
            <h3 className="text-lg font-semibold text-white mb-4">选择网盘</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              {[
                { name: 'Google Drive', icon: '📁', color: 'hover:border-blue-500' },
                { name: 'Dropbox', icon: '📦', color: 'hover:border-blue-400' },
                { name: 'OneDrive', icon: '☁️', color: 'hover:border-blue-300' },
              ].map((cloud) => (
                <button
                  key={cloud.name}
                  onClick={() => processAudio(new Blob(), `${cloud.name}文件`)}
                  className={`p-6 bg-slate-900/50 border border-slate-600 rounded-xl ${cloud.color} hover:bg-slate-700/50 transition-all`}
                >
                  <span className="text-4xl block mb-2">{cloud.icon}</span>
                  <span className="text-white font-medium">{cloud.name}</span>
                </button>
              ))}
            </div>
            <button
              onClick={() => setMode(null)}
              className="w-full py-3 rounded-full border border-slate-600 text-slate-300 hover:bg-slate-700/50 transition-all"
            >
              取消
            </button>
          </div>
        )}

        {/* 转写结果 */}
        {currentResult && !isProcessing && (
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-slate-700/50">
              <div>
                <h3 className="font-semibold text-white">{currentResult.fileName}</h3>
                <p className="text-sm text-slate-400">
                  {currentResult.timestamp.toLocaleString('zh-CN')}
                </p>
              </div>
              <button
                onClick={() => setCurrentResult(null)}
                className="p-2 rounded-full hover:bg-slate-700/50 transition-all"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="p-6">
              <div className="bg-slate-900/50 rounded-xl p-4 max-h-96 overflow-y-auto mb-4">
                <pre className="whitespace-pre-wrap text-slate-300 font-sans text-sm leading-relaxed">
                  {currentResult.text}
                </pre>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={copyResult}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-primary/20 text-primary rounded-xl hover:bg-primary/30 transition-all"
                >
                  {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                  {copied ? '已复制' : '复制全文'}
                </button>
                <button
                  onClick={downloadResult}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-secondary/20 text-secondary rounded-xl hover:bg-secondary/30 transition-all"
                >
                  <Download className="w-5 h-5" />
                  下载TXT
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-700/50 mt-12">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center">
          <p className="text-sm text-slate-500">
            Voice AI Transcriber © 2026 | 支持 iOS/Android/Web
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
