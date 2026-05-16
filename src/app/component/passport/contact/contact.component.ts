import { Component, ViewChild, ElementRef } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { HttpClient } from '@angular/common/http';

import { environment } from 'src/app/environments/environment';

@Component({
  selector: 'app-component-contact',
  imports: [FormsModule],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss',
})
export class ContactComponent {
  ADMIN_DATA = environment.endpoints.cerberus.data + '/admin';
  AVATAR_REPO = environment.endpoints.authorize.public;

  constructor(private http: HttpClient) {}

  title = '';
  message = '';

  update(): void {
    const form = new FormData();

    form.append('title', this.title);
    form.append('message', this.message);

    if (this.img001File) form.append('img001', this.img001File);
    if (this.img002File) form.append('img002', this.img002File);
    if (this.img003File) form.append('img003', this.img003File);
    if (this.img004File) form.append('img004', this.img004File);

    this.http.post(`${this.ADMIN_DATA}/send`, form).subscribe({
      next: () => {
        this.resetMessage();
        alert('Message sent');
      },
      error: () => alert('Failed to send'),
    });
  }

  resetMessage(): void {
    this.title = '';
    this.message = '';

    this.activeTab = 0;

    this.img001File = null;
    this.img001Url = this.AVATAR_REPO + '/camera.webp';

    this.img002File = null;
    this.img002Url = this.AVATAR_REPO + '/camera.webp';

    this.img003File = null;
    this.img003Url = this.AVATAR_REPO + '/camera.webp';

    this.img004File = null;
    this.img004Url = this.AVATAR_REPO + '/camera.webp';
  }

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  activeTab = 0;

  img001File: File | null = null;
  img001Url = this.AVATAR_REPO + '/camera.webp';

  img002File: File | null = null;
  img002Url = this.AVATAR_REPO + '/camera.webp';

  img003File: File | null = null;
  img003Url = this.AVATAR_REPO + '/camera.webp';

  img004File: File | null = null;
  img004Url = this.AVATAR_REPO + '/camera.webp';

  onTabOne(): void {
    this.activeTab = 0;
  }

  onTabTwo(): void {
    this.activeTab = 1;
  }

  onTabThree(): void {
    this.activeTab = 2;
  }

  onTabFour(): void {
    this.activeTab = 3;
  }

  onFileSelectTriggered(): void {
    this.fileInput.nativeElement.click();
  }

  clear(index: number) {
    if (index !== this.activeTab) return;
    if (this.activeTab === 0) {
      this.img001File = null;
      this.img001Url = this.AVATAR_REPO + '/camera.webp';
    } else if (this.activeTab === 1) {
      this.img002File = null;
      this.img002Url = this.AVATAR_REPO + '/camera.webp';
    } else if (this.activeTab === 2) {
      this.img003File = null;
      this.img003Url = this.AVATAR_REPO + '/camera.webp';
    } else if (this.activeTab === 3) {
      this.img004File = null;
      this.img004Url = this.AVATAR_REPO + '/camera.webp';
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      const reader = new FileReader();

      const file = input.files[0];

      if (!file.type.match(/image\/(jpeg|png|webp)/)) {
        alert('Invalid file type');
        return;
      }

      if (this.activeTab === 0) {
        this.img001File = input.files[0];
        reader.onload = () => (this.img001Url = reader.result as string);
        reader.readAsDataURL(this.img001File);
      } else if (this.activeTab === 1) {
        this.img002File = input.files[0];
        reader.onload = () => (this.img002Url = reader.result as string);
        reader.readAsDataURL(this.img002File);
      } else if (this.activeTab === 2) {
        this.img003File = input.files[0];
        reader.onload = () => (this.img003Url = reader.result as string);
        reader.readAsDataURL(this.img003File);
      } else if (this.activeTab === 3) {
        this.img004File = input.files[0];
        reader.onload = () => (this.img004Url = reader.result as string);
        reader.readAsDataURL(this.img004File);
      }

      this.fileInput.nativeElement.value = '';
    }
  }
}
