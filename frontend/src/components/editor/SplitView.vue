<script setup>
const props = defineProps({
  showEditor: { type: Boolean, default: true },
  showPreview: { type: Boolean, default: true },
  canToggleEditor: { type: Boolean, default: true },
  canTogglePreview: { type: Boolean, default: true },
});
const emit = defineEmits(['update:showEditor', 'update:showPreview']);

function toggleEditor() {
  if (!props.canToggleEditor) return;
  emit('update:showEditor', !props.showEditor);
}

function togglePreview() {
  if (!props.canTogglePreview) return;
  emit('update:showPreview', !props.showPreview);
}
</script>

<template>
  <div class="split-view">
    <div class="split-view-toolbar">
      <button v-if="canToggleEditor" @click="toggleEditor">
        {{ showEditor ? 'hide markdown' : 'show markdown' }}
      </button>
      <button v-if="canTogglePreview" @click="togglePreview">
        {{ showPreview ? 'hide preview' : 'show preview' }}
      </button>
    </div>
    <div class="split-view-panels">
      <div v-if="showEditor" class="split-view-panel split-view-editor">
        <slot name="editor" />
      </div>
      <div v-if="showPreview" class="split-view-panel split-view-preview">
        <slot name="preview" />
      </div>
    </div>
  </div>
</template>
