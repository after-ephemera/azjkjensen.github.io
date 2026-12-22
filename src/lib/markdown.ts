import { readdirSync, readFileSync } from 'node:fs';
import type { RehypePlugin, RemarkPlugin } from '@astrojs/markdown-remark';
import { fromHtml } from 'hast-util-from-html';
import { SKIP, visit } from 'unist-util-visit';
import { movedPages } from '../site';

const gistDir = 'content/gists';
const gists = new Map(readdirSync(gistDir).map((file) => file.split('.') as [string, string]));

/** Swap an embedded gist script for the code itself, kept in content/gists. */
export const inlineGists: RemarkPlugin = () => (tree) => {
  visit(tree, 'html', (node, index, parent) => {
    const id = /<script src="https:\/\/gist\.github\.com\/[\w-]+\/(\w+)\.js"><\/script>/.exec(node.value)?.[1];
    if (!id || !parent || index === undefined) return;
    const lang = gists.get(id);
    if (!lang) throw new Error(`Save gist ${id} as ${gistDir}/${id}.<language extension>`);
    parent.children[index] = { type: 'code', lang, value: readFileSync(`${gistDir}/${id}.${lang}`, 'utf8').trimEnd() };
  });
};

/** Drop `{:target="_blank"}`, left over from Jekyll, which prints as text everywhere else. */
export const stripKramdownAttributes: RemarkPlugin = () => (tree) => {
  visit(tree, 'text', (node) => {
    node.value = node.value.replace(/\{:[^}]*\}/g, '');
  });
};

const headingTags = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];

/** Start every post's headings at h2 with no skipped levels, and drop one that repeats the title. */
export const tidyHeadings: RehypePlugin = () => (tree, file) => {
  const textOf = (node: any): string => node.value ?? (node.children ?? []).map(textOf).join('');
  const title = String(file.data.astro?.frontmatter?.['title'] ?? '').toLowerCase();
  const first = tree.children.findIndex((node) => node.type === 'element');
  const opening = tree.children[first];
  if (opening?.type === 'element' && headingTags.includes(opening.tagName) && textOf(opening).toLowerCase() === title) {
    tree.children.splice(first, 1);
  }

  const used = new Set<string>();
  visit(tree, 'element', (node) => {
    if (headingTags.includes(node.tagName)) used.add(node.tagName);
  });
  const levels = [...used].sort();
  visit(tree, 'element', (node) => {
    const level = levels.indexOf(node.tagName);
    if (level >= 0) node.tagName = `h${level + 2}`;
  });
};

export const tidyLinks: RehypePlugin = () => (tree) => {
  visit(tree, 'element', (node) => {
    if (node.tagName !== 'a') return;
    const href = String(node.properties['href'] ?? '');
    if (movedPages[href]) node.properties['href'] = movedPages[href];
    if (/^https?:/.test(href)) Object.assign(node.properties, { target: '_blank', rel: 'noopener' });
  });
};

const icon = (name: string) =>
  readFileSync(`node_modules/@phosphor-icons/core/assets/bold/${name}-bold.svg`, 'utf8').replace('<svg', '<svg aria-hidden="true"');
const copyButton = `<button type="button" class="needs-js" data-copy>${icon('copy')}${icon('check')}<span class="sr-only" aria-live="polite">copy code</span></button>`;

/** Put a copy button beside each code block. src/design/copy-code.ts makes it work. */
export const addCopyButtons: RehypePlugin = () => (tree) => {
  visit(tree, 'element', (node, index, parent) => {
    if (node.tagName !== 'pre' || !parent || index === undefined) return;
    parent.children[index] = {
      type: 'element',
      tagName: 'div',
      properties: { className: ['code'] },
      children: [node, ...(fromHtml(copyButton, { fragment: true }).children as typeof node[])],
    };
    return SKIP;
  });
};
