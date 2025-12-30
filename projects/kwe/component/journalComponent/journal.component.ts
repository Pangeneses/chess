import { Component, ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';

import { environment } from '../../../kwe/environments/environment';

@Component({
  selector: 'lib-component-journal',
  imports: [],
  templateUrl: './journal.component.html',
  styleUrl: './journal.component.scss',
})
export class JournalComponent {

  readonly IMAGE_ASSETS = environment.endpoints.reds.public;

  constructor(
  ) { }

  onUpdate() {

  }

  bannerFile: File | null = null;
  bannerURL = 'camera.webp';

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  onFileSelectTriggered(): void {

    this.fileInput.nativeElement.click();

  }

  onFileSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {

      this.bannerFile = input.files[0];

      const reader = new FileReader();

      reader.onload = () => this.bannerURL = reader.result as string;

      reader.readAsDataURL(this.bannerFile);

    }

  }

  journaldescPlaceholder = 'Journal description.';

  @ViewChild('journaldesc') journalDesc!: ElementRef<HTMLTextAreaElement>;

}
