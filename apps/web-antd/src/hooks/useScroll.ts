// hooks/useScroll.ts
import { ref } from 'vue'

interface ScrollOptions {
  duration?: number      // 滚动动画持续时间
  threshold?: number     // 滚动阈值
  immediate?: boolean    // 是否立即滚动
}

export function useScroll() {
  const isUserScrolling = ref(false)
  let scrollTimeout: number | null = null

  /**
   * 初始化滚动监听
   */
  const initScrollListener = (element: HTMLElement) => {
    const onScroll = () => {
      if (scrollTimeout) {
        clearTimeout(scrollTimeout)
      }

      isUserScrolling.value = true
      scrollTimeout = window.setTimeout(() => {
        isUserScrolling.value = false
      }, 1000)
    }

    element.addEventListener('scroll', onScroll)
    return () => {
      element.removeEventListener('scroll', onScroll)
      if (scrollTimeout) {
        clearTimeout(scrollTimeout)
      }
    }
  }

  /**
   * 平滑滚动到指定位置
   */
  const smoothScrollTo = (element: HTMLElement, to: number, duration: number = 300) => {
    const start = element.scrollTop
    const change = to - start
    const startTime = performance.now()

    const animateScroll = (currentTime: number) => {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)

      const easeProgress = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2

      element.scrollTop = start + change * easeProgress

      if (progress < 1) {
        requestAnimationFrame(animateScroll)
      }
    }

    requestAnimationFrame(animateScroll)
  }

  /**
   * 滚动到底部
   */
  const scrollToBottom = (
    element: HTMLElement,
    options: ScrollOptions = {}
  ) => {
    const {
      immediate = false,
      duration = 300,
      threshold = 100
    } = options

    const distanceToBottom = element.scrollHeight - (element.scrollTop + element.clientHeight)

    // 如果用户正在滚动，且距离底部超过阈值，则不自动滚动
    if (isUserScrolling.value && distanceToBottom > threshold) {
      return
    }

    const targetScroll = element.scrollHeight - element.clientHeight

    if (immediate) {
      element.scrollTop = targetScroll
    } else {
      smoothScrollTo(element, targetScroll, duration)
    }
  }

  return {
    isUserScrolling,
    initScrollListener,
    scrollToBottom,
    smoothScrollTo
  }
}
