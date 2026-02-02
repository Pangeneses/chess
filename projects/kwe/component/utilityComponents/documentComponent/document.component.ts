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
  SimpleChanges
} from '@angular/core';

import { CommonModule, DOCUMENT } from '@angular/common';

@Component({
  selector: 'app-component-document',
  imports: [CommonModule],
  templateUrl: './document.component.html',
  styleUrls: ['./document.component.scss'],
})
export class DocumentComponent implements AfterViewInit, OnChanges {

  constructor(@Inject(DOCUMENT) private doc: Document) {}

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
    if (
      changes['html'] &&
      this.ready &&
      this.editor.nativeElement.innerHTML !== this.html
    ) {
      this.editor.nativeElement.innerHTML = this.html || '';
    }
  }

  /* ============================================================
     SELECTION CORE
  ============================================================ */

  private getSelection(): Selection | null {
    const sel = this.doc.getSelection();
    return sel && sel.rangeCount ? sel : null;
  }

  private getRange(): Range | null {
    const sel = this.getSelection();
    return sel ? sel.getRangeAt(0) : null;
  }

  /**
   * Save selection as character offsets relative to editor root
   */
  private saveSelection():
    | { start: number; end: number }
    | null {

    const sel = this.getSelection();
    if (!sel) return null;

    const range = sel.getRangeAt(0);
    const pre = range.cloneRange();

    pre.selectNodeContents(this.editor.nativeElement);
    pre.setEnd(range.startContainer, range.startOffset);

    const start = pre.toString().length;
    const end = start + range.toString().length;

    return { start, end };
  }

  /**
   * Restore selection from character offsets
   */
  private restoreSelection(bookmark: { start: number; end: number }) {
    const root = this.editor.nativeElement;
    const walker = this.doc.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT
    );

    let charCount = 0;
    let startNode: Text | null = null;
    let startOffset = 0;
    let endNode: Text | null = null;
    let endOffset = 0;

    let node: Text | null;
    while ((node = walker.nextNode() as Text | null)) {
      const nextCount = charCount + node.length;

      if (!startNode && bookmark.start <= nextCount) {
        startNode = node;
        startOffset = bookmark.start - charCount;
      }

      if (bookmark.end <= nextCount) {
        endNode = node;
        endOffset = bookmark.end - charCount;
        break;
      }

      charCount = nextCount;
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
     INLINE FORMATTING
  ============================================================ */

  toggleInline(tag: string) {
    const range = this.getRange();
    if (!range) return;

    const bookmark = this.saveSelection();
    const root = this.editor.nativeElement;
    const tagName = tag.toUpperCase();

    if (this.rangeHasTag(range, tagName, root)) {
      this.unwrapTag(range, tagName, root);
    } else {
      const el = this.doc.createElement(tag);
      el.appendChild(range.extractContents());
      range.insertNode(el);
    }

    if (bookmark) this.restoreSelection(bookmark);
    this.emitHtml();
  }

  private rangeHasTag(
    range: Range,
    tagName: string,
    root: HTMLElement
  ): boolean {
    const walker = this.doc.createTreeWalker(
      root,
      NodeFilter.SHOW_ELEMENT,
      {
        acceptNode: (node: any) =>
          node.tagName === tagName &&
          range.intersectsNode(node)
            ? NodeFilter.FILTER_ACCEPT
            : NodeFilter.FILTER_SKIP
      }
    );
    return walker.nextNode() !== null;
  }

  private unwrapTag(
    range: Range,
    tagName: string,
    root: HTMLElement
  ) {
    const walker = this.doc.createTreeWalker(
      root,
      NodeFilter.SHOW_ELEMENT,
      {
        acceptNode: (node: any) =>
          node.tagName === tagName &&
          range.intersectsNode(node)
            ? NodeFilter.FILTER_ACCEPT
            : NodeFilter.FILTER_SKIP
      }
    );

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
     SUPER / SUB SCRIPT
  ============================================================ */

  toggleScript(type: 'super' | 'sub') {
    const range = this.getRange();
    if (!range) return;

    const bookmark = this.saveSelection();
    this.unwrapScript(range);

    if (this.getScriptState(range) !== type) {
      const span = this.doc.createElement('span');
      span.style.verticalAlign = type;
      span.style.fontSize = '0.75em';
      span.appendChild(range.extractContents());
      range.insertNode(span);
    }

    if (bookmark) this.restoreSelection(bookmark);
    this.emitHtml();
  }

  private getScriptState(range: Range): 'super' | 'sub' | 'none' {
    let node: Node | null = range.startContainer;
    if (node instanceof Text) node = node.parentElement;

    while (node && node !== this.editor.nativeElement) {
      if (
        node instanceof HTMLElement &&
        (node.style.verticalAlign === 'super' ||
         node.style.verticalAlign === 'sub')
      ) {
        return node.style.verticalAlign as any;
      }
      node = node.parentElement;
    }
    return 'none';
  }

  private unwrapScript(range: Range) {
    const root = this.editor.nativeElement;
    const walker = this.doc.createTreeWalker(
      root,
      NodeFilter.SHOW_ELEMENT,
      {
        acceptNode: (node: any) =>
          node.style &&
          (node.style.verticalAlign === 'super' ||
           node.style.verticalAlign === 'sub') &&
          range.intersectsNode(node)
            ? NodeFilter.FILTER_ACCEPT
            : NodeFilter.FILTER_SKIP
      }
    );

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

  applyBlock(tag: string) {
    const range = this.getRange();
    if (!range) return;

    const bookmark = this.saveSelection();
    let block = range.startContainer as HTMLElement;

    while (
      block &&
      block !== this.editor.nativeElement &&
      !['P','DIV','H1','H2','H3','H4','LI'].includes(block.tagName)
    ) {
      block = block.parentElement!;
    }

    if (!block || block === this.editor.nativeElement) return;

    const replacement = this.doc.createElement(tag);
    replacement.innerHTML = block.innerHTML;
    block.replaceWith(replacement);

    if (bookmark) this.restoreSelection(bookmark);
    this.emitHtml();
  }

  applyHeading(event: any) {
    this.applyBlock(event.target.value);
  }

  /* ============================================================
     LISTS + INDENT
  ============================================================ */

  insertList(type: 'ul' | 'ol') {
    const range = this.getRange();
    if (!range) return;

    const bookmark = this.saveSelection();
    let block = range.startContainer as HTMLElement;

    while (
      block &&
      block !== this.editor.nativeElement &&
      !['P','DIV','LI'].includes(block.tagName)
    ) {
      block = block.parentElement!;
    }

    const list = this.doc.createElement(type);
    const li = this.doc.createElement('li');

    li.appendChild(range.extractContents());
    list.appendChild(li);
    block.replaceWith(list);

    if (bookmark) this.restoreSelection(bookmark);
    this.emitHtml();
  }

  adjustIndent(level: number) {
    const range = this.getRange();
    if (!range) return;

    const bookmark = this.saveSelection();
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

    if (bookmark) this.restoreSelection(bookmark);
    this.emitHtml();
  }

  /* ============================================================
     INSERTIONS
  ============================================================ */

  insertHtml(html: string) {
    const range = this.getRange();
    if (!range) return;

    const bookmark = this.saveSelection();
    const fragment = range.createContextualFragment(html);

    range.deleteContents();
    range.insertNode(fragment);

    if (bookmark) this.restoreSelection(bookmark);
    this.emitHtml();
  }

  insertLink() {
    const url = prompt('Enter URL:');
    if (url) this.insertHtml(`<a href="${url}" target="_blank">${url}</a>`);
  }

  insertImage() {
    const src = prompt('Image URL:');
    if (src) this.insertHtml(`<img src="${src}" alt="">`);
  }

  insertVideo() {
    const src = prompt('Video URL:');
    if (src)
      this.insertHtml(
        `<video controls src="${src}" style="max-width:100%"></video>`
      );
  }

  insertFunction() {
    this.insertHtml(
      `<span class="mathjax">\\( x^2 + y^2 = z^2 \\)</span>`
    );
  }

  /* ============================================================
     FONT STYLES
  ============================================================ */

  applyFont(event: any) {
    const family = event.target.value;
    if (family) this.applyInlineStyle('fontFamily', family);
  }

  applyFontSize(event: any) {
    const size = event.target.value;
    if (size) this.applyInlineStyle('fontSize', size + 'px');
  }

  private applyInlineStyle(
    prop: keyof CSSStyleDeclaration,
    value: string
  ) {
    const range = this.getRange();
    if (!range) return;

    const bookmark = this.saveSelection();
    const span = this.doc.createElement('span');

    (span.style as any)[prop] = value;
    span.appendChild(range.extractContents());
    range.insertNode(span);

    if (bookmark) this.restoreSelection(bookmark);
    this.emitHtml();
  }

  /* ============================================================
     COMMAND ROUTER
  ============================================================ */

  format(cmd: string) {
    switch (cmd) {
      case 'bold': this.toggleInline('strong'); break;
      case 'italic': this.toggleInline('em'); break;
      case 'underline': this.toggleInline('u'); break;
      case 'strikeThrough': this.toggleInline('s'); break;
      case 'superscript': this.toggleScript('super'); break;
      case 'subscript': this.toggleScript('sub'); break;
      case 'insertUnorderedList': this.insertList('ul'); break;
      case 'insertOrderedList': this.insertList('ol'); break;
      case 'indent': this.adjustIndent(1); break;
      case 'outdent': this.adjustIndent(-1); break;
    }
  }

  /* ============================================================
     HTML SYNC
  ============================================================ */

  onInput() {
    this.emitHtml();
  }

  private emitHtml() {
    this.htmlChange.emit(this.editor.nativeElement.innerHTML);
  }
}
