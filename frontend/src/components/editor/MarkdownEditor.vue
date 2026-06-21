<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from 'vue';
import { EditorView, keymap } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { markdown } from '@codemirror/lang-markdown';
import uploadsApi from '../../api/uploads';

const props = defineProps({
  modelValue: { type: String, default: '' },
  readOnly: { type: Boolean, default: false },
});
const emit = defineEmits(['update:modelValue']);

const containerRef = ref(null);
let view = null;

function insertAtCursor(text) {
  if (!view) return;
  const pos = view.state.selection.main.head;
  view.dispatch({ changes: { from: pos, insert: text } });
}

async function uploadAndInsert(file) {
  if (!file || !file.type.startsWith('image/')) return;
  const placeholder = `![uploading ${file.name}...]()`;
  insertAtCursor(placeholder);
  try {
    const { url } = await uploadsApi.uploadImage(file);
    const doc = view.state.doc.toString();
    const replaced = doc.replace(placeholder, `![${file.name}](${url})`);
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: replaced } });
  } catch (err) {
    const doc = view.state.doc.toString();
    const replaced = doc.replace(placeholder, '');
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: replaced } });
  }
}

function handlePaste(event) {
  const file = Array.from(event.clipboardData?.files || [])[0];
  if (file) {
    event.preventDefault();
    uploadAndInsert(file);
  }
}

function handleDrop(event) {
  const file = Array.from(event.dataTransfer?.files || [])[0];
  if (file) {
    event.preventDefault();
    uploadAndInsert(file);
  }
}

onMounted(() => {
  const state = EditorState.create({
    doc: props.modelValue,
    extensions: [
      history(),
      keymap.of([...defaultKeymap, ...historyKeymap]),
      markdown(),
      EditorView.lineWrapping,
      EditorView.editable.of(!props.readOnly),
      EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          emit('update:modelValue', update.state.doc.toString());
        }
      }),
    ],
  });
  view = new EditorView({ state, parent: containerRef.value });
  containerRef.value.addEventListener('paste', handlePaste);
  containerRef.value.addEventListener('drop', handleDrop);
});

watch(
  () => props.modelValue,
  (value) => {
    if (view && value !== view.state.doc.toString()) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value } });
    }
  },
);

defineExpose({ insertAtCursor });

onBeforeUnmount(() => {
  if (view) {
    view.destroy();
  }
});
</script>

<template>
  <div ref="containerRef" class="markdown-editor"></div>
</template>
