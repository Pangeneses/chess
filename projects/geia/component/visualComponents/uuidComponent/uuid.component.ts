import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-component-uuid',
  templateUrl: './uuid.component.html',
  styleUrls: ['./uuid.component.scss'],
})
export class UuidComponent {
  @Output() emitNew = new EventEmitter<void>();
  @Output() emitFind = new EventEmitter<string>();

  @Input() ImpNew: boolean = false;
  @Input() ImpFind: boolean = false;

  @Input() label: string = '';

  @Input() txt: string = '';
  @Input() uid: bigint = 0n;

  isValid = false;

  constructor() {
    this.isValid = true;
  }

  onNew() {
    this.generate();
    this.emitNew.emit();
  }

  onFind() {
    this.emitFind.emit(this.txt);
  }

  onInput(event: any) {
    let value: string = event.target.value;

    value = value.replace(/[\{\}\-]/g, '');

    value = value.toUpperCase().replace(/[^0-9A-F]/g, '');

    value = value.slice(0, 32);

    let formatted = '';
    if (value.length > 0) formatted += value.slice(0, 8);
    if (value.length > 8) formatted += '-' + value.slice(8, 12);
    if (value.length > 12) formatted += '-' + value.slice(12, 16);
    if (value.length > 16) formatted += '-' + value.slice(16, 20);
    if (value.length > 20) formatted += '-' + value.slice(20, 32);

    if (formatted.length === 36) {
      formatted = `{${formatted}}`;
    }

    this.txt = formatted;
  }

  generate() {
    this.uid = this.generateUUID128();
    this.txt = this.uuidToString(this.uid);
  }

  generateUUID128(): bigint {
    const high = (BigInt(Math.floor(Math.random() * Number.MAX_SAFE_INTEGER)) << 32n) | BigInt(Math.floor(Math.random() * Number.MAX_SAFE_INTEGER));

    const low = (BigInt(Math.floor(Math.random() * Number.MAX_SAFE_INTEGER)) << 32n) | BigInt(Math.floor(Math.random() * Number.MAX_SAFE_INTEGER));

    return (high << 64n) | low;
  }

  uuidToString(uuid: bigint): string {
    const mask16 = 0xffffn;
    const mask32 = 0xffffffffn;
    const mask48 = 0xffffffffffffn;

    const d1 = Number((uuid >> 96n) & mask32);
    const d2 = Number((uuid >> 80n) & mask16);
    const d3 = Number((uuid >> 64n) & mask16);
    const d4 = Number((uuid >> 48n) & mask16);
    const d5 = Number(uuid & mask48);

    const hex = (num: number, width: number) => num.toString(16).toUpperCase().padStart(width, '0');

    return `{${hex(d1, 8)}-${hex(d2, 4)}-${hex(d3, 4)}-${hex(d4, 4)}-${hex(d5, 12)}}`;
  }

  stringToUUID(str: string): bigint {
    if (!/^\{[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12}\}$/.test(str)) {
      throw new Error('Invalid GUID.');
    }

    const d1 = BigInt('0x' + str.slice(1, 9));
    const d2 = BigInt('0x' + str.slice(10, 14));
    const d3 = BigInt('0x' + str.slice(15, 19));
    const d4 = BigInt('0x' + str.slice(20, 24));
    const d5 = BigInt('0x' + str.slice(25, 37));

    return (d1 << 96n) | (d2 << 80n) | (d3 << 64n) | (d4 << 48n) | d5;
  }
}
