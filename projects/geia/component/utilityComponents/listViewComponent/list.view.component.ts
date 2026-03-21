import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter } from '@angular/core';

import { ListViewNode, ListViewStem, ListViewLeaf, isStem } from '../../../types/listViewTypes/list.view.types';

@Component({
  selector: 'app-component-tree',
  imports: [CommonModule],
  templateUrl: './tree.component.html',
  styleUrl: './tree.component.scss',
})
export class ListViewComponent {
  @Input() label: string = '';
  @Input() nodes: ListViewNode[] = [];
  @Input() nodeIco: string = '';
  @Input() terminateIco: string = '';

  @Output() leafClick = new EventEmitter<ListViewLeaf>();

  expanded = new Set<string>();

  isStem = isStem;

  toggle(id: string) {
    if (this.expanded.has(id)) this.expanded.delete(id);
    else this.expanded.add(id);
  }

  isExpanded(id: string): boolean {
    return this.expanded.has(id);
  }

  onleafClick(leaf: ListViewLeaf) {
    this.leafClick.emit(leaf);
  }
}
