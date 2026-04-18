import { Component, Output, Input, EventEmitter, OnChanges } from '@angular/core';

export enum IPVEnum {
  IPv4 = 'IPv4',
  IPv6 = 'IPv6'
}

@Component({
  selector: 'app-component-ipv',
  templateUrl: './ipv.component.html',
  styleUrls: ['./ipv.component.scss'],
})
export class IpvComponent implements OnChanges {
  @Output() emitConnect = new EventEmitter<void>();

  @Input() mode: IPVEnum = IPVEnum.IPv4;
  @Input() label: string = '';
  @Input() txt: string = '';

  value = '';

  isValid = false;

  ngOnChanges() {
    this.onInput(this.txt);
  }

  onInput(event: any) {
    const value = event.target.value;

    const ipv4Regex =
      /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;

    const ipv6Regex =
      /^(([0-9A-Fa-f]{1,4}:){7}([0-9A-Fa-f]{1,4}|:)|(([0-9A-Fa-f]{1,4}:){1,7}:)|(([0-9A-Fa-f]{1,4}:){1,6}:[0-9A-Fa-f]{1,4})|(([0-9A-Fa-f]{1,4}:){1,5}(:[0-9A-Fa-f]{1,4}){1,2})|(([0-9A-Fa-f]{1,4}:){1,4}(:[0-9A-Fa-f]{1,4}){1,3})|(([0-9A-Fa-f]{1,4}:){1,3}(:[0-9A-Fa-f]{1,4}){1,4})|(([0-9A-Fa-f]{1,4}:){1,2}(:[0-9A-Fa-f]{1,4}){1,5})|([0-9A-Fa-f]{1,4}:)((:[0-9A-Fa-f]{1,4}){1,6})|(:)((:[0-9A-Fa-f]{1,4}){1,7}|:))$/;

    switch (this.mode) {
      case IPVEnum.IPv4:
        this.isValid = ipv4Regex.test(value);
        break;

      case IPVEnum.IPv6:
        this.isValid = ipv6Regex.test(value);
        break;

      default:
        this.isValid = false;
        break;
    }

    if(!this.isValid) {
      this.value = '';
      this.txt = '';
    } else {
      this.value = value;
      this.txt = value;
    }
  }

  connect() {
    if (this.isValid) {
      this.emitConnect.emit();
    }
  }
}

