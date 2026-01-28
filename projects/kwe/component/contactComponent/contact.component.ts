import { Component, Output, ViewChild, ElementRef, EventEmitter } from '@angular/core';

@Component({
  selector: 'lib-component-contact',
  imports: [],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss',
})
export class ContactComponent {
  
  constructor() {}

  onUpdate() {

  }

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  onAppendImageOne(): void {

    this.fileInput.nativeElement.click();

  }

  onAppendImageTwo(): void {

    this.fileInput.nativeElement.click();

  }

  onAppendImageThree(): void {

    this.fileInput.nativeElement.click();

  }

  onAppendImageFour(): void {

    this.fileInput.nativeElement.click();

  }

  onFileSelected(event: Event): void {

    const file = (event.target as HTMLInputElement).files?.[0];

    if (file) {

      const reader = new FileReader();

      reader.onload = () => {
        //this.avatarUrl = reader.result;
      };

      reader.readAsDataURL(file);

    }

  }
  
}
