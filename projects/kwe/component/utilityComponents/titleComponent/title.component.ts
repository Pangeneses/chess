import { Component, Input, Output, EventEmitter, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-component-title',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './title.component.html',
  styleUrl: './title.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TitleComponent),
      multi: true
    }
  ]
})
export class TitleComponent implements ControlValueAccessor {
  @Input() placeholder: string = 'TITLE';
  @Input() maxLines: number = 1; // 1 or 2
  
  value: string = '';
  showPlaceholder = true;
  disabled = false;

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  onFocus(): void {
    this.showPlaceholder = false;
  }

  onBlur(event: FocusEvent): void {
    const content = (event.target as HTMLElement).textContent?.trim() || '';
    this.value = content;
    this.showPlaceholder = content === '';
    this.onChange(content);
    this.onTouched();
  }

  onInput(event: Event): void {
    const content = (event.target as HTMLElement).textContent?.trim() || '';
    this.value = content;
    this.showPlaceholder = content === '';
    this.onChange(content);
  }

  // ControlValueAccessor implementation
  writeValue(value: string): void {
    this.value = value || '';
    this.showPlaceholder = !this.value;
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}