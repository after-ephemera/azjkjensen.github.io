import { fromHtml } from 'hast-util-from-html';
import { toHtml } from 'hast-util-to-html';

type Node = ReturnType<typeof fromHtml>['children'][number];

export interface Section {
  /** Heading id, kept so links into the page work. */
  id: string;
  title: string;
  html: string;
  /** What comes before, in and after the section's first list. */
  before: string;
  items: string[];
  after: string;
}

const isTag = (node: Node, ...names: string[]) => node.type === 'element' && names.includes(node.tagName);
const text = (node: any): string => node.value ?? (node.children ?? []).map(text).join('');

/** Split rendered markdown at its headings, so a page can lay out each section its own way. */
export function splitSections(html: string) {
  const groups: { id: string; title: string; nodes: Node[] }[] = [{ id: '', title: '', nodes: [] }];
  for (const node of fromHtml(html, { fragment: true }).children) {
    if (node.type === 'element' && isTag(node, 'h2', 'h3', 'h4')) groups.push({ id: String(node.properties['id']), title: text(node).replace(/:$/, ''), nodes: [] });
    else groups.at(-1)!.nodes.push(node);
  }
  const unused = new Map(groups.map(({ id, title, nodes }) => [title, toSection(id, title, nodes)]));
  return {
    take(title: string) {
      const section = unused.get(title);
      unused.delete(title);
      return section;
    },
    /** Sections the page has not placed. Render these, so new writing always shows up. */
    rest: () => [...unused.values()],
  };
}

function toSection(id: string, title: string, nodes: Node[]): Section {
  const at = nodes.findIndex((node) => isTag(node, 'ul'));
  const list = nodes[at];
  return {
    id,
    title,
    html: toHtml(nodes),
    before: toHtml(at < 0 ? nodes : nodes.slice(0, at)),
    items: list?.type === 'element' ? list.children.filter((n) => n.type === 'element').map((li) => toHtml(li.children)) : [],
    after: at < 0 ? '' : toHtml(nodes.slice(at + 1)),
  };
}
