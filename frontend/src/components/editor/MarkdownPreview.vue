<script setup>
import { computed } from 'vue';
import MarkdownIt from 'markdown-it';
import DOMPurify from 'dompurify';

const props = defineProps({
  source: { type: String, default: '' },
});

const md = new MarkdownIt({ html: false, linkify: true });

const html = computed(() => DOMPurify.sanitize(md.render(props.source || '')));
</script>

<template>
  <div class="markdown-preview" v-html="html"></div>
</template>
