import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';

import { UserService } from '../../../service/userService/user.service';
import { JournalService } from '../../../service/journalService/journal.service';
import { JournalBannerService } from '../../../service/journalBannerService/journal.banner.service';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';
import { Journal } from '../../../types/journalTypes/journal.types';

@Component({
  selector: 'app-component-journal',
  imports: [],
  templateUrl: './journal.component.html',
  styleUrl: './journal.component.scss',
})
export class JournalComponent implements OnInit {
  readonly JBANNER_REPO = environment.endpoints.cerberus.public + '/jbanner';

  CurrentUser: UserExtended | null = null;
  CurrentJournal: Journal | null = null;

  bannerFile: File | null = null;
  bannerURL = this.JBANNER_REPO + '/camera.webp';

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  journaldescPlaceholder = 'Journal description.';

  @ViewChild('journaldesc') journalDesc!: ElementRef<HTMLTextAreaElement>;

  constructor(
    private userService: UserService,
    private journalService: JournalService,
    private journalBannerService: JournalBannerService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.userService.currentUser$.subscribe((user) => {
      this.CurrentUser = user;

      if (this.CurrentUser === null) {
        this.router.navigate(['/']);
        return;
      }

      this.journalService.getJournalByUserID(this.CurrentUser.ID).subscribe((journal) => {
        if (journal) {
          this.CurrentJournal = journal;
          this.bannerURL = this.JBANNER_REPO + '/' + this.CurrentJournal.JournalBanner;
          this.journalDesc.nativeElement.value = this.CurrentJournal.JournalDesc;
        } 
      });
    });
  }

  onUpdate() {
    if (!this.CurrentUser?.ID) {
      alert('Cannot submit article: missing user ID.');
      return;
    }

    if (!this.bannerFile) {
      alert('Bannner required.');
      return;
    }

    if (!this.journalDesc) {
      alert('Journal description required.');
      return;
    }

    const finalizeAndPost = (imageFilename: string) => {
      this.journalService
        .setJournalDescription(
          this.CurrentUser!.ID,
          this.journalDesc.nativeElement.value,
          imageFilename,
        )
        .subscribe({
          next: () => {
            alert('Journal updated!');
          },
          error: (err) => {
            this.journalBannerService.deleteImageFileFromServer(imageFilename);
            console.error('Upload error', err);
            if (err.error) {
              console.error('Backend error:', err.error);
            } else if (err.message) {
              alert('Update failed: ' + err.message);
            } else {
              alert('Update failed: Unknown error');
            }
          },
        });
    };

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
  }

  onFileSelectTriggered(): void {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      this.bannerFile = input.files[0];

      const reader = new FileReader();

      reader.onload = () => (this.bannerURL = reader.result as string);

      reader.readAsDataURL(this.bannerFile);
    }
  }
}
