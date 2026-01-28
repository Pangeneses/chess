import { Component, OnInit, ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';

import { UserService } from '../../../kwe/service/userService/user.service';
import { JournalService } from '../../../kwe/service/journalService/journal.service'
import { JournalBannerService } from '../../../kwe/service/journalBannerService/journal.banner.service'

import { environment } from '../../../kwe/environments/environment';

@Component({
  selector: 'lib-component-journal',
  imports: [],
  templateUrl: './journal.component.html',
  styleUrl: './journal.component.scss',
})
export class JournalComponent implements OnInit {

  CurrentUser: any = null;

  readonly IMAGE_ASSETS = environment.endpoints.reds.public;

  constructor(
    private userService: UserService,
    private journalService: JournalService,
    private journalBannerService: JournalBannerService
  ) { }

  ngOnInit(): void {

    this.userService.currentUser$.subscribe((userForm) => {

      if (userForm) {

        this.CurrentUser = userForm.getRawValue();

      }

    });

  }

  onUpdate() {

    if (!this.journalDesc) {

      alert('Journal description required.');

      return;

    }

    const journalData: any = {
      JournalDescription: this.journalDesc.nativeElement.value
    };

    const finalizeAndPost = (imageFilename: string | null) => {

      if (this.bannerURL) {

        journalData.BannerImage = imageFilename;

      }

      if (!this.CurrentUser?.ID) {

        alert('Cannot submit article: missing user ID.');

        return;

      }

      this.journalService.setJournalDescription(
        this.CurrentUser.ID, 
        journalData.JournalDescription, 
        journalData.BannerImage).subscribe({
        next: () => {

          alert('Journal updated!');

        },
        error: (err) => {

          console.error('Upload error', err);

          if (err.error) {

            console.error('Backend error:', err.error);

            if (err.error.details) {

              console.error('Validation details:', err.error.details);

              alert(
                'Validation failed:\n' +
                Object.entries(err.error.details)
                  .map(([field, info]: any) => `${field}: ${info.message || JSON.stringify(info)}`)
                  .join('\n'),
              );
            } else {

              alert('Update failed: ' + (err.error.error || 'Unknown server error.'));

            }
          } else if (err.message) {

            alert('Update failed: ' + err.message);

          } else {

            alert('Update failed: Unknown error');

          }

        },

      });

    };

    if (this.bannerFile) {

      this.journalBannerService.sendImageFileToServer(this.bannerFile).subscribe({
        next: (res: any) => {

          const imageFilename = res?.file?.filename;

          finalizeAndPost(imageFilename);

        },
        error: (err) => {

          console.error('Banner upload error:', err);

          alert('Banner upload failed.');

        },
      });
    } else {

      finalizeAndPost(null);

    }

  }

  bannerFile: File | null = null;
  bannerURL = this.IMAGE_ASSETS + '/camera.webp';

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
