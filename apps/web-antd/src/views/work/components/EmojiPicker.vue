<template>
  <div class="emoji-picker" v-if="show" >
    <div class="emoji-categories">
      <button v-for="category in categories"
              :key="category.name"
              :class="{ active: currentCategory === category.name }"
              @click="currentCategory = category.name">
        <i :class="category.icon"></i>
      </button>
    </div>
    <div class="emoji-list">
      <div  v-for="emoji in currentEmojis"
              :key="emoji"
            @click.stop="selectEmoji(emoji)">
        {{ emoji }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const props = defineProps<{
  show: boolean
}>()

const emit = defineEmits<{
  (e: 'select', emoji: string): void
}>()

const currentCategory = ref('smileys')

const categories = [
  { name: 'smileys', icon: 'far fa-smile', emojis: ['😀', '😃', '😄', '😁', '😅', '😂', '🤣', '😊', '😇', '🙂', '😉', '😌', '😍', '🥰', '😘'] },
  { name: 'gestures', icon: 'far fa-hand-paper', emojis: ['👋', '🤚', '🖐', '✋', '🖖', '👌', '🤌', '🤏', '✌', '🤞', '🤟', '🤘', '🤙'] },
  { name: 'symbols', icon: 'far fa-heart', emojis: ['❤', '🧡', '💛', '💚', '💙', '💜', '🤎', '🖤', '🤍', '💯', '✨', '💫', '💥'] },
]

const currentEmojis = computed(() => {
  return categories.find(c => c.name === currentCategory.value)?.emojis || []
})

const selectEmoji = (emoji: string) => {
  emit('select', emoji)
}
</script>

<style scoped>
.emoji-picker {
  position: absolute;
  bottom: 100%;
  right: 0;
  width: 300px;
  height: 300px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  margin-bottom: 10px;
}

.emoji-categories {
  display: flex;
  padding: 8px;
  border-bottom: 1px solid #eee;
}

.emoji-categories button {
  background: none;
  border: none;
  padding: 8px;
  cursor: pointer;
  opacity: 0.5;
}

.emoji-categories button.active {
  opacity: 1;
}

.emoji-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 4px;
}

.emoji-list button {
  background: none;
  border: none;
  padding: 8px;
  cursor: pointer;
  font-size: 20px;
  border-radius: 4px;
}

.emoji-list button:hover {
  background: #f5f5f5;
}
</style>
