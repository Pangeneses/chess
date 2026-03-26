import { Component, AfterViewInit, ViewChild, Output, Input, EventEmitter, ElementRef } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { PhoneNumberUtil, PhoneNumberFormat, PhoneNumberType, AsYouTypeFormatter, PhoneNumber } from 'google-libphonenumber';

import { RegionComponent, Region } from '../regionComponent/region.component';

@Component({
  selector: 'app-component-phone-number',
  imports: [FormsModule, RegionComponent],
  templateUrl: './phone.number.component.html',
  styleUrls: ['./phone.number.component.scss'],
})
export class PhoneNumberComponent implements AfterViewInit {
  @ViewChild('phoneInput', { static: true }) phoneInput!: ElementRef<HTMLInputElement>;

  @Output() emitUpdated = new EventEmitter<void>();

  @Input() label: string = '';
  @Input() txt: string = '';

  private phoneUtil = PhoneNumberUtil.getInstance();
  private formatter?: AsYouTypeFormatter;

  region: Region = {code: 'CA', name: 'Canada', dialCode: '+1', flag: '<img class="emoji" draggable="false" alt="🇨🇦" sr…wemoji.maxcdn.com/v/14.0.2/svg/1f1e8-1f1e6.svg"/>'};

  placeholder = 'Enter phone number';

  isValid = false;

  constructor(private elRef: ElementRef) { }

  ngAfterViewInit() {
    this.updatePlaceholder();
  }

  onUpdated(event: any) {
    console.log('onUpdated:', event);
    try {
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
      const number: PhoneNumber = this.phoneUtil.parseAndKeepRawInput(this.txt, this.region.code);
      const valid = this.phoneUtil.isValidNumberForRegion(number, this.region.code);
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

    this.formatter = new AsYouTypeFormatter(this.region.code);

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
    this.region.code = iso.toUpperCase();

    try {
      const dialCode = this.phoneUtil.getCountryCodeForRegion(iso);

      this.region.dialCode = `+${dialCode}`;

      this.emitUpdated.emit();
    } catch {
      this.region.dialCode = '+';
    }
  }

  private updatePlaceholder() {
    try {
      console.log(this.region);
      const example = this.phoneUtil.getExampleNumberForType(this.region.code, PhoneNumberType.MOBILE);
      console.log(example);
      this.placeholder = this.phoneUtil.format(example, PhoneNumberFormat.NATIONAL);
    } catch {
      console.log('fail');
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
      this.formatter = new AsYouTypeFormatter(this.region.code);
    }

    this.formatter.clear();

    let formatted = '';

    for (const ch of this.txt) {
      formatted = this.formatter.inputDigit(ch);
    }

    this.txt = formatted;
  }
}
