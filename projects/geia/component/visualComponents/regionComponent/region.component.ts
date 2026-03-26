import { Component, OnInit, AfterViewInit, Output, Input, EventEmitter, ElementRef, HostListener } from '@angular/core';

import { PhoneNumberUtil } from 'google-libphonenumber';
import twemoji from 'twemoji';

export interface Region {
  code: string;
  name: string;
  dialCode: string;
  flag: string;
}

@Component({
  selector: 'app-component-region',
  templateUrl: './region.component.html',
  styleUrls: ['./region.component.scss'],
})
export class RegionComponent implements OnInit, AfterViewInit {
  @Output() emitUpdated = new EventEmitter<Region>();

  private phoneUtil = PhoneNumberUtil.getInstance();

  regions: Region[] = [];

  @Input() region: Region = { code: 'CA', name: '', dialCode: '+1', flag: '<img class="emoji" draggable="false" alt="🇨🇦" sr…wemoji.maxcdn.com/v/14.0.2/svg/1f1e8-1f1e6.svg"/>' };

  selectCountry = false;

  constructor(private elRef: ElementRef) {}

  ngOnInit(): void {
    this.buildRegionList();

    this.updateCountry(this.region.code);
  }

  ngAfterViewInit(): void {
    twemoji.parse(this.elRef.nativeElement, {
      folder: 'svg',
      ext: '.svg',
    });
  }

  @HostListener('document:click', ['$event'])
  onDocClick(event: MouseEvent) {
    const clickedInside = this.elRef.nativeElement.contains(event.target);
    if (!clickedInside) {
      this.selectCountry = false;
    }
  }

  private buildRegionList() {
    try {
      const regionSet = this.phoneUtil.getSupportedRegions();
      const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });
      this.regions = Array.from(regionSet)
        .map((code) => ({
          code: code,
          name: regionNames.of(code) || code,
          dialCode: '+' + this.phoneUtil.getCountryCodeForRegion(code),
          flag: this.getFlagEmoji(code),
        }))
        .sort((a, b) => a.name.localeCompare(b.name));
      console.log(this.regions);
    } catch (err) {
      console.error('Failed to build region map', err);
      this.regions = [];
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

  selectACountry() {
    this.selectCountry = !this.selectCountry;
    if (this.selectCountry) {
      setTimeout(() => {
        const container = this.elRef.nativeElement.querySelector('.ux-selection-card');
        if (container) {
          twemoji.parse(container, { folder: 'svg', ext: '.svg' });
        }
      }, 0);
    }
  }

  onSelectCountry(code: string) {
    console.log(code);
    this.updateCountry(code);
    this.selectCountry = false;
  }

  updateCountry(iso: string) {
    this.region.code = iso.toUpperCase();
      console.log(this.region);
    this.region.flag = this.getFlagEmoji(iso);
    try {
      const dialCode = this.phoneUtil.getCountryCodeForRegion(iso);
      this.region.dialCode = `+${dialCode}`;
      console.log(this.region);
      this.emitUpdated.emit(this.region);
    } catch {
      this.region.dialCode = '+';
    }
  }
}
