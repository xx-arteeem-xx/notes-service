const MarkdownIt = require('markdown-it');
const { JSDOM } = require('jsdom');
const DOMPurify = require('dompurify');

const md = new MarkdownIt({ html: false, linkify: true });
const { window } = new JSDOM('');
const purify = DOMPurify(window);

function renderMarkdown(markdown) {
  const rawHtml = md.render(markdown || '');
  return purify.sanitize(rawHtml);
}

module.exports = { renderMarkdown };
