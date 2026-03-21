import { CommonModule } from '@angular/common';
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

import { ListViewNode, ListViewStem, ListViewLeaf, isStem } from '../../../types/listViewTypes/list.view.types';

@Component({
  selector: 'app-component-list-view',
  imports: [CommonModule],
  templateUrl: './list.view.component.html',
  styleUrl: './list.view.component.scss',
})
export class ListViewComponent implements OnInit {
  isStem = isStem;

  @Input() label: string = '';
  @Input() nodes: ListViewNode[] = [];
  @Input() collapsedIco: string = '';
  @Input() expandedIco: string = '';

  @Output() leafClick = new EventEmitter<ListViewLeaf>();

  expanded = new Set<string>();
  listedNodes: ListViewNode[] = [];
  visibleNodes = new Map<string, ListViewNode[]>();

  constructor() {}

  ngOnInit() {
    for (const node of this.nodes) {
      this.listedNodes.push(this.stripChildren(node));
    }
  }

  private stripChildren(node: ListViewNode): ListViewNode {
    if (!isStem(node)) return node;
    return { ...node, children: [] };
  }

  toggle(id: string, children: ListViewNode[]) {
    if (this.expanded.has(id)) {
      this.expanded.delete(id);
      this.visibleNodes.delete(id);
    } else {
      this.expanded.add(id);
      this.visibleNodes.set(id, children);
    }
  }

  isExpanded(id: string): boolean {
    return this.expanded.has(id);
  }

  onleafClick(leaf: ListViewLeaf) {
    this.leafClick.emit(leaf);
  }
}
