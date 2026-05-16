import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';

@Component({
  selector: 'app-component-dropdown',
  imports: [CommonModule],
  templateUrl: './dropdown.component.html',
  styleUrl: './dropdown.component.scss',
})
export class DropdownComponent {
  @Input() options: string[] = [];
  @Input() selected: string = '';
  
  @Output() selectedChange = new EventEmitter<string>();
  
  isOpen = false;

  toggle(): void {
    this.isOpen = !this.isOpen;
  }

  select(option: string): void {
    this.selected = option;
    this.selectedChange.emit(option);
    this.isOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('app-component-dropdown')) {
      this.isOpen = false;
    }
  }
}