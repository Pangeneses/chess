import { Component, OnInit, AfterViewInit, Input, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PhoneNumberUtil, PhoneNumberFormat, PhoneNumberType, AsYouTypeFormatter, PhoneNumber } from 'google-libphonenumber';
import twemoji from 'twemoji';

@Component({
  selector: 'app-component-phone',
  imports: [CommonModule],
  templateUrl: './phone.component.html',
  styleUrls: ['./phone.component.scss']
})
export class PhoneComponent implements OnInit, AfterViewInit {

  private phoneUtil = PhoneNumberUtil.getInstance();
  private formatter?: AsYouTypeFormatter;

  @ViewChild('phoneInput', { static: true }) phoneInput!: ElementRef<HTMLInputElement>;

  @Input() country: string = 'CA';
  @Input() value: string = ''; // user input (digits only or formatted)

  dialCode: string = '+1';
  flagEmoji: string = '';
  formatted: string = '';
  placeholder: string = '';

  regions: { code: string; name: string; dialCode: string; flag: string }[] = [];

  constructor(private elRef: ElementRef) { }

  ngOnInit(): void {

    this.buildRegionList();

    this.updateCountry(this.country);

    if (this.value) this.setValue(this.country, this.value);

  }

  ngAfterViewInit(): void {

    twemoji.parse(this.elRef.nativeElement, {
      folder: 'svg',
      ext: '.svg'
    });

  }

  private buildRegionList() {

    try {

      const regionSet = this.phoneUtil.getSupportedRegions();

      const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });

      this.regions = Array.from(regionSet)
        .map((region) => ({
          code: region,
          name: regionNames.of(region) || region,
          dialCode: '+' + this.phoneUtil.getCountryCodeForRegion(region),
          flag: this.getFlagEmoji(region)
        }))
        .sort((a, b) => a.name.localeCompare(b.name));

    } catch (err) {

      console.error('Failed to build region map', err);

      this.regions = [];

    }

  }

  updateCountry(iso: string) {

    this.country = iso.toUpperCase();

    this.flagEmoji = this.getFlagEmoji(iso);

    try {

      const code = this.phoneUtil.getCountryCodeForRegion(iso);

      this.dialCode = `+${code}`;

      this.formatter = new AsYouTypeFormatter(this.country);

      this.updatePlaceholder();

      if (this.value) {
        this.formatCellphone();
      }

    } catch {

      this.dialCode = '+';
      this.placeholder = 'Enter phone number';

    }

  }

  private updatePlaceholder() {

    try {

      const example = this.phoneUtil.getExampleNumberForType(this.country, PhoneNumberType.MOBILE);

      this.placeholder = this.phoneUtil.format(example, PhoneNumberFormat.NATIONAL);

    } catch {

      this.placeholder = 'Enter phone number';

    }

  }

  onInput(e: Event) {

    const input = e.target as HTMLInputElement;

    const raw = input.value.replace(/[^\d]/g, '');

    this.value = raw;

    this.formatCellphone();

    input.value = this.formatted;

  }

  private formatCellphone() {

    if (!this.formatter) {

      this.formatter = new AsYouTypeFormatter(this.country);

    }

    this.formatter.clear();

    let formatted = '';

    for (const ch of this.value) {

      formatted = this.formatter.inputDigit(ch);

    }

    this.formatted = formatted;

  }

  setValue(country: string, rawNumber: string) {

    const clean = rawNumber.replace(/[^\d]/g, '');

    this.updateCountry(country);

    this.formatter = new AsYouTypeFormatter(this.country);

    let formatted = '';

    for (const ch of clean) {

      formatted = this.formatter.inputDigit(ch);

    }

    this.value = clean;

    this.formatted = formatted;

    if (this.phoneInput) {

      this.phoneInput.nativeElement.value = this.formatted;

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

      const number: PhoneNumber = this.phoneUtil.parseAndKeepRawInput(this.value, this.country);

      const valid = this.phoneUtil.isValidNumberForRegion(number, this.country);

      const national = number.getNationalNumber()?.toString() ?? '';

      const cc = `+${number.getCountryCode()}`;

      const e164 = this.phoneUtil.format(number, PhoneNumberFormat.E164);

      return {
        valid,
        country: this.country,
        countryCode: cc,
        nationalNumber: national,
        e164
      };

    } catch {

      return {
        valid: false,
        country: this.country,
        countryCode: this.dialCode,
        nationalNumber: '',
        e164: ''
      };

    }

  }

  private getFlagEmoji(iso: string): string {

    if (!iso || iso.length !== 2) return '🏳️';

    const emoji = iso
      .toUpperCase()
      .split('')
      .map((c) => String.fromCodePoint(127397 + c.charCodeAt(0)))
      .join('');

    return twemoji.parse(emoji, { folder: 'svg', ext: '.svg' });

  }

  selectCountry = false;

  selectACountry() {

    this.selectCountry = !this.selectCountry;

    if (this.selectCountry) {

      setTimeout(() => {

        const container = this.elRef.nativeElement.querySelector('.phone-selection-card');

        if (container) {

          twemoji.parse(container, { folder: 'svg', ext: '.svg' });

        }

      }, 0);

    }

  }

  onSelectCountry(regionCode: string) {

    this.updateCountry(regionCode);

    this.selectCountry = false;

  }

}