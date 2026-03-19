import { CommonModule, DOCUMENT } from '@angular/common';
import {
  Component,
  AfterViewInit,
  Inject,
  ViewChild,
  ElementRef,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges,
} from '@angular/core';

@Component({
  selector: 'app-component-document',
  imports: [CommonModule],
  templateUrl: './document.component.html',
  styleUrls: ['./document.component.scss'],
})
export class DocumentComponent implements AfterViewInit, OnChanges {
  @Inject(DOCUMENT) doc: Document;

  constructor() {
    this.doc = new Document();
  }

  @ViewChild('editor') editor!: ElementRef<HTMLDivElement>;

  @Input() html = '';
  @Output() htmlChange = new EventEmitter<string>();

  private ready = false;

  /* ============================================================
     LIFECYCLE
  ============================================================ */

  ngAfterViewInit() {
    this.editor.nativeElement.innerHTML = this.html || '';
    this.ready = true;
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['html'] && this.ready && this.editor.nativeElement.innerHTML !== this.html)
      this.editor.nativeElement.innerHTML = this.html || '';
  }

  /* ============================================================
     SELECTION
  ============================================================ */

  private get root(): HTMLDivElement {
    return this.editor.nativeElement;
  }

  private getSelection(): Selection | null {
    const sel = this.doc.getSelection();
    return sel?.rangeCount ? sel : null;
  }

  private getRange(): Range | null {
    return this.getSelection()?.getRangeAt(0) ?? null;
  }

  private saveSelection(): { start: number; end: number } | null {
    const sel = this.getSelection();
    if (!sel) return null;

    const range = sel.getRangeAt(0);
    const pre = range.cloneRange();
    pre.selectNodeContents(this.root);
    pre.setEnd(range.startContainer, range.startOffset);

    const start = pre.toString().length;
    return { start, end: start + range.toString().length };
  }

  private restoreSelection(bookmark: { start: number; end: number }) {
    const walker = this.doc.createTreeWalker(this.root, NodeFilter.SHOW_TEXT);

    let charCount = 0;
    let startNode: Text | null = null,
      startOffset = 0;
    let endNode: Text | null = null,
      endOffset = 0;

    let node: Text | null;
    while ((node = walker.nextNode() as Text | null)) {
      const next = charCount + node.length;

      if (!startNode && bookmark.start <= next) {
        startNode = node;
        startOffset = bookmark.start - charCount;
      }

      if (bookmark.end <= next) {
        endNode = node;
        endOffset = bookmark.end - charCount;
        break;
      }

      charCount = next;
    }

    if (!startNode || !endNode) return;

    const range = this.doc.createRange();
    range.setStart(startNode, startOffset);
    range.setEnd(endNode, endOffset);

    const sel = this.doc.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  }

  /* ============================================================
     COMMAND ROUTER
  ============================================================ */

  format(cmd: string) {
    switch (cmd) {
      case 'bold':
        return this.toggleInline('strong');
      case 'italic':
        return this.toggleInline('em');
      case 'underline':
        return this.toggleInline('u');
      case 'strikeThrough':
        return this.toggleInline('s');
      case 'superscript':
        return this.toggleScript('super');
      case 'subscript':
        return this.toggleScript('sub');
      case 'insertUnorderedList':
        return this.insertList('ul');
      case 'insertOrderedList':
        return this.insertList('ol');
      case 'indent':
        return this.adjustIndent(1);
      case 'outdent':
        return this.adjustIndent(-1);
    }
  }

  /* ============================================================
     CORE EDIT WRAPPER
     Saves selection, runs mutation, restores, emits.
  ============================================================ */

  private withSelection(fn: (range: Range) => void) {
    const range = this.getRange();
    if (!range) return;

    const bookmark = this.saveSelection();
    fn(range);
    if (bookmark) this.restoreSelection(bookmark);
    this.emitHtml();
  }

  /* ============================================================
     INLINE FORMATTING
  ============================================================ */

  toggleInline(tag: string) {
    this.withSelection((range) => {
      const tagName = tag.toUpperCase();

      if (this.rangeHasTag(range, tagName)) {
        this.unwrapNodes(range, (node) => (node as Element).tagName === tagName);
      } else {
        const el = this.doc.createElement(tag);
        el.appendChild(range.extractContents());
        range.insertNode(el);
      }

      // clean up empty nodes and normalize adjacent text
      this.root.normalize();
      this.cleanEmpty(this.root);
    });
  }

  private cleanEmpty(node: Node) {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        this.cleanEmpty(child);
        if ((child as Element).innerHTML === '') child.parentNode?.removeChild(child);
      }
    }
  }

  /* ============================================================
     SUPER / SUB SCRIPT
  ============================================================ */

  toggleScript(type: 'super' | 'sub') {
    this.withSelection((range) => {
      const current = this.getScriptState(range);

      this.unwrapNodes(
        range,
        (node) =>
          node instanceof HTMLElement &&
          (node.style.verticalAlign === 'super' || node.style.verticalAlign === 'sub'),
      );

      if (current !== type) {
        const span = this.doc.createElement('span');
        span.style.verticalAlign = type;
        span.style.fontSize = '0.75em';
        span.appendChild(range.extractContents());
        range.insertNode(span);
      }
    });
  }

  private getScriptState(range: Range): 'super' | 'sub' | 'none' {
    let node: Node | null =
      range.startContainer instanceof Text
        ? range.startContainer.parentElement
        : range.startContainer;

    while (node && node !== this.root) {
      if (node instanceof HTMLElement) {
        const va = node.style.verticalAlign;
        if (va === 'super' || va === 'sub') return va;
      }
      node = (node as Element).parentElement;
    }
    return 'none';
  }

  /* ============================================================
     SHARED UNWRAP
  ============================================================ */

  private rangeHasTag(range: Range, tagName: string): boolean {
    const walker = this.doc.createTreeWalker(this.root, NodeFilter.SHOW_ELEMENT, {
      acceptNode: (node: any) =>
        node.tagName === tagName && range.intersectsNode(node)
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_SKIP,
    });
    return walker.nextNode() !== null;
  }

  private unwrapNodes(range: Range, predicate: (node: Node) => boolean) {
    const walker = this.doc.createTreeWalker(this.root, NodeFilter.SHOW_ELEMENT, {
      acceptNode: (node: any) =>
        predicate(node) && range.intersectsNode(node)
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_SKIP,
    });

    const targets: HTMLElement[] = [];
    let n = walker.nextNode();
    while (n) {
      targets.push(n as HTMLElement);
      n = walker.nextNode();
    }

    for (const el of targets) {
      const parent = el.parentNode!;
      while (el.firstChild) parent.insertBefore(el.firstChild, el);
      parent.removeChild(el);
    }
  }

  /* ============================================================
     BLOCK FORMATTING
  ============================================================ */

  private getBlockAncestor(range: Range): HTMLElement | null {
    const blockTags = ['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'LI'];
    let block = range.startContainer as HTMLElement;

    while (block && block !== this.root && !blockTags.includes(block.tagName))
      block = block.parentElement!;

    return block && block !== this.root ? block : null;
  }

  applyBlock(tag: string) {
    this.withSelection((range) => {
      const block = this.getBlockAncestor(range);
      if (!block) return;

      const replacement = this.doc.createElement(tag);
      replacement.innerHTML = block.innerHTML;
      block.replaceWith(replacement);
    });
  }

  applyHeading(event: Event) {
    this.applyBlock((event.target as HTMLSelectElement).value);
  }

  /* ============================================================
     LISTS + INDENT
  ============================================================ */

  insertList(type: 'ul' | 'ol') {
    this.withSelection((range) => {
      const block = this.getBlockAncestor(range);
      if (!block) return;

      const list = this.doc.createElement(type);
      const li = this.doc.createElement('li');
      li.appendChild(range.extractContents());
      list.appendChild(li);
      block.replaceWith(list);
    });
  }

  adjustIndent(level: number) {
    this.withSelection((range) => {
      let li = range.startContainer as HTMLElement;
      while (li && li.tagName !== 'LI') li = li.parentElement!;
      if (!li) return;

      const parentList = li.parentElement!;
      if (level > 0) {
        const nested = this.doc.createElement(parentList.tagName.toLowerCase());
        parentList.replaceChild(nested, li);
        nested.appendChild(li);
      } else {
        parentList.parentElement!.insertBefore(li, parentList.nextSibling);
      }
    });
  }

  /* ============================================================
     INSERTIONS
  ============================================================ */

  insertHtml(html: string) {
    this.withSelection((range) => {
      range.deleteContents();
      range.insertNode(range.createContextualFragment(html));
    });
  }

  insertLink(url: string) {
    if (url) this.insertHtml(`<a href="${url}" target="_blank">${url}</a>`);
  }

  insertImage(src: string) {
    if (src) this.insertHtml(`<img src="${src}" alt="">`);
  }

  insertFunction() {
    this.insertHtml(`<span class="mathjax">\\( x^2 + y^2 = z^2 \\)</span>`);
  }

  /* ============================================================
     FONT STYLES
  ============================================================ */

  applyFont(event: Event) {
    this.applyInlineStyle('fontFamily', (event.target as HTMLSelectElement).value);
  }

  applyFontSize(event: Event) {
    this.applyInlineStyle('fontSize', (event.target as HTMLSelectElement).value + 'px');
  }

  private applyInlineStyle(prop: keyof CSSStyleDeclaration, value: string) {
    if (!value) return;

    this.withSelection((range) => {
      const span = this.doc.createElement('span');
      (span.style as any)[prop] = value;
      span.appendChild(range.extractContents());
      range.insertNode(span);
    });
  }

  /* ============================================================
     HTML SYNC
  ============================================================ */

  onInput() {
    this.emitHtml();
  }

  private emitHtml() {
    this.htmlChange.emit(this.root.innerHTML);
  }
}
