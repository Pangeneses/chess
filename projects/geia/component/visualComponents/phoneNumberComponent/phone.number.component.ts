import { Component, ViewChild, Output, Input, EventEmitter, ElementRef } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { PhoneNumberUtil, PhoneNumberFormat, PhoneNumberType, AsYouTypeFormatter, PhoneNumber } from 'google-libphonenumber';

import { RegionComponent, Region } from '../regionComponent/region.component';

@Component({
  selector: 'app-component-phone-number',
  imports: [FormsModule, RegionComponent],
  templateUrl: './phone.number.component.html',
  styleUrls: ['./phone.number.component.scss'],
})
export class PhoneNumberComponent {
  @ViewChild('phoneInput', { static: true }) phoneInput!: ElementRef<HTMLInputElement>;

  @Output() emitUpdated = new EventEmitter<void>();

  @Input() label: string = '';
  @Input() txt: string = '';

  private phoneUtil = PhoneNumberUtil.getInstance();
  private formatter?: AsYouTypeFormatter;

  region: Region = {code: 'CA', name: 'Canada', dialCode: '', flag: ''};

  placeholder = 'Enter phone number';

  isValid = false;

  constructor(private elRef: ElementRef) {
    this.updatePlaceholder();
  }

  onUpdated(event: any) {
    try {

      //console.log(event);
      this.formatter = new AsYouTypeFormatter(event.code);

      this.updatePlaceholder();

      if (this.txt) {
        this.formatNumber();
      }
    } catch {
      this.region.dialCode = '+';
      this.placeholder = 'Enter phone number';
    }
  }

  getValue(): {
    valid: boolean;
    country: string;
    countryCode: string;
    nationalNumber: string;
    e164: string;
  } {
    try {
      const number: PhoneNumber = this.phoneUtil.parseAndKeepRawInput(this.txt, this.region.name);

      const valid = this.phoneUtil.isValidNumberForRegion(number, this.region.name);

      const national = number.getNationalNumber()?.toString() ?? '';

      const cc = `+${number.getCountryCode()}`;

      const e164 = this.phoneUtil.format(number, PhoneNumberFormat.E164);

      return {
        valid,
        country: this.region.name,
        countryCode: cc,
        nationalNumber: national,
        e164,
      };
    } catch {
      return {
        valid: false,
        country: this.region.name,
        countryCode: this.region.dialCode,
        nationalNumber: '',
        e164: '',
      };
    }
  }

  setValue(country: string, rawNumber: string) {
    const clean = rawNumber.replace(/[^\d]/g, '');

    this.updateCountry(country);

    this.formatter = new AsYouTypeFormatter(this.region.name);

    let formatted = '';

    for (const ch of clean) {
      formatted = this.formatter.inputDigit(ch);
    }

    this.txt = clean;

    if (this.phoneInput) {
      this.phoneInput.nativeElement.value = this.txt;
    }
  }

  updateCountry(iso: string) {
    this.region.name = iso.toUpperCase();

    try {
      const code = this.phoneUtil.getCountryCodeForRegion(iso);

      this.region.dialCode = `+${code}`;

      this.emitUpdated.emit();
    } catch {
      this.region.dialCode = '+';
    }
  }

  private updatePlaceholder() {
    try {
      console.log(this.region.name);
      const example = this.phoneUtil.getExampleNumberForType(this.region.name, PhoneNumberType.MOBILE);
      console.log(example);
      this.placeholder = this.phoneUtil.format(example, PhoneNumberFormat.NATIONAL);
    } catch {
      console.log(this.region.name);
      this.placeholder = 'Enter phone number';
    }
  }

  onInput(e: Event) {
    const input = e.target as HTMLInputElement;

    const raw = input.value.replace(/[^\d]/g, '');

    this.txt = raw;

    this.formatNumber();

    input.value = this.txt;
  }

  private formatNumber() {
    if (!this.formatter) {
      this.formatter = new AsYouTypeFormatter(this.region.name);
    }

    this.formatter.clear();

    let formatted = '';

    for (const ch of this.txt) {
      formatted = this.formatter.inputDigit(ch);
    }

    this.txt = formatted;
  }
}
