import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  AfterViewInit,
  Output,
  ViewChild,
  ElementRef,
  EventEmitter,
} from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UserService } from '../../../service/userService/user.service';
import { AvatarService } from '../../../service/avatarService/avatar.service';

import { PhoneComponent } from '../../utilityComponents/phoneComponent/phone.component';

import { environment } from '../../../environments/environment';

import { UserExtended } from '../../../types/userTypes/user.types';

@Component({
  selector: 'app-component-profile',
  imports: [CommonModule, ReactiveFormsModule, PhoneComponent],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit, AfterViewInit {
  form: FormGroup;

  currentUser: UserExtended | null = null;

  avatarFile: File | null = null;
  avatarURL = environment.endpoints.auth.public + '/camera.webp';

  @Output() notify = new EventEmitter<void>();

  @ViewChild(PhoneComponent) phone!: PhoneComponent;
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  userBioPlaceholder = 'User Bio';
  usernamePlaceholder = 'Username';
  firstNamePlaceholder = 'First Name';
  lastNamePlaceholder = 'Last Name';
  addressOnePlaceholder = 'Address One';
  addressTwoPlaceholder = 'Address Two';
  cityPlaceholder = 'City';
  regionPlaceholder = 'Region';
  postPlaceholder = 'Post';
  countryPlaceholder = 'Country';
  emailPlaceholder = 'EMail';
  cellphonePlaceholder = 'Cellphone';
  dateOfBirthPlaceholder = 'Date of Birth';
  passwordPlaceholder = 'Password';
  reenterPlaceholder = 'Re-Enter Password';

  constructor(
    private userService: UserService,
    private avatarService: AvatarService,
  ) {
    this.form = userService.formBuilder();
  }

  ngOnInit(): void {
    this.userService.currentUser$.subscribe((user) => {
      if (!user || user?.Username === null || user?.Username === '') {
        this.currentUser = null;
        this.form = this.userService.formBuilder();

        this.avatarFile = null;
        this.avatarURL = environment.endpoints.auth.public + '/camera.webp';

        if (this.phone) this.phone.setValue('CA', '');

        return;
      }

      if (this.currentUser && this.currentUser === user) {
        console.log('⚠️ Duplicate importForm ignored.');

        return;
      }

      this.currentUser = user;
      this.form.patchValue(user);

      if (user?.Avatar !== '') {
        this.avatarURL = `${environment.endpoints.auth.public}/${user?.Avatar}`;
      }

      const dobValue = user.DateOfBirth;

      if (dobValue) {
        const formattedDOB = dobValue.substring(0, 10);
        this.form.get('DateOfBirth')?.setValue(formattedDOB, { emitEvent: false });
      }

      const rawPhone: string = user?.Cellphone || '';
      const region: string = user?.CellphoneRegion || 'CA';

      if (rawPhone) {
        setTimeout(() => {
          try {
            this.phone.setValue(region, rawPhone);
          } catch (err) {
            console.error('❌ Failed to set stored phone', err);
            this.phone.setValue('CA', '');
          }
        }, 50);
      }
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      const dob = this.form.get('DateOfBirth')?.value;

      if (dob) {
        this.form.get('DateOfBirth')?.setValue(dob, { emitEvent: true });
      }
    }, 100);
  }

  private buildSendForm(): FormGroup {
    const sendForm = this.userService.formBuilder();

    if (this.currentUser) {
      sendForm.patchValue(this.currentUser);
    } else {
      console.warn('⚠️ No current user — building form from current form values');
      sendForm.patchValue(this.form.value);
    }

    const phoneData = this.phone.getValue();

    if (phoneData.valid) {
      sendForm.get('Cellphone')?.setValue(phoneData.e164);
      sendForm.get('CellphoneRegion')?.setValue(phoneData.country);
    } else {
      sendForm.get('Cellphone')?.setValue('');
      sendForm.get('CellphoneRegion')?.setValue('');
    }

    return sendForm;
  }

  onUpdate() {
    const sendForm = this.buildSendForm();
    const avatarBak = sendForm.get('Avatar')?.value;

    console.log(sendForm.value);

    const request$ = this.currentUser
      ? this.userService.updateUser(sendForm.value, this.avatarFile)
      : this.userService.createUser(sendForm.value, this.avatarFile);

    if (!request$) return;

    request$.subscribe({
      next: (res) => {
        console.log(`✅ ${this.currentUser ? 'Update' : 'Create'} user success`, res);

        if (this.currentUser && this.avatarFile) {
          this.avatarService.deleteImageFileFromServer(avatarBak).subscribe({
            next: (res) => console.log('✅ Old avatar deleted', res),
            error: (err) => console.error('❌ Delete old avatar error', err),
          });
        }

        this.currentUser = res.user;
        this.userService.setCurrentUser(res.user);

        this.notify.emit();
      },
      error: (err) => {
        console.error(`❌ ${this.currentUser ? 'PUT' : 'POST'} error`, err);
      },
    });
  }

  onDelete() {
    this.notify.emit();
  }

  onFileSelectTriggered(): void {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      const file = input.files[0];

      if (!file.type.match(/image\/(jpeg|png|webp)/)) {
        alert('Invalid file type');
        return;
      }
      
      this.avatarFile = input.files[0];

      const reader = new FileReader();

      reader.onload = () => (this.avatarURL = reader.result as string);

      reader.readAsDataURL(this.avatarFile);
    }
  }

  private handleBlur(
    field: string,
    placeholderProp: string,
    messages: Record<string, string>,
  ): void {
    const control = this.form.get(field);

    
    console.log(control?.value);

    if (!control) return;

    control.markAsTouched();

    for (const key of Object.keys(messages)) {
      if (control.errors?.[key]) {
        control.patchValue('');

        (this as any)[placeholderProp] = messages[key];

        return;
      }
    }
  }

  onUserBioBlur(): void {
    this.handleBlur('UserBio', 'userBioPlaceholder', { pattern: 'Must follow standard pattern.' });
  }

  onUsernameBlur(): void {
    this.handleBlur('Username', 'usernamePlaceholder', {
      required: 'Username is required',
      minlength: 'At least 8 characters',
      pattern: 'Must follow standard Username pattern a-zA-Z0-9.',
    });
  }

  onFirstNameBlur(): void {
    this.handleBlur('FirstName', 'firstNamePlaceholder', {
      required: 'First Name is required',
      pattern: 'Must follow standard pattern a-z A-Z.',
    });
  }

  onLastNameBlur(): void {
    this.handleBlur('LastName', 'lastNamePlaceholder', {
      required: 'Last Name is required',
      pattern: 'Must follow standard pattern a-z A-Z.',
    });
  }

  onAddressOneBlur(): void {
    this.handleBlur('AddressOne', 'addressOnePlaceholder', {
      pattern: 'Must follow standard pattern.',
    });
  }

  onAddressTwoBlur(): void {
    this.handleBlur('AddressTwo', 'addressTwoPlaceholder', {
      pattern: 'Must follow standard pattern.',
    });
  }

  onCityBlur(): void {
    this.handleBlur('City', 'cityPlaceholder', { pattern: 'Must follow standard pattern.' });
  }

  onRegionBlur(): void {
    this.handleBlur('Region', 'regionPlaceholder', { pattern: 'Must follow standard pattern.' });
  }

  onPostBlur(): void {
    this.handleBlur('Post', 'postPlaceholder', { pattern: 'Must follow standard pattern.' });
  }

  onCountryBlur(): void {
    this.handleBlur('Country', 'countryPlaceholder', { pattern: 'Must follow standard pattern.' });
  }

  onEMailBlur(): void {
    this.handleBlur('EMail', 'emailPlaceholder', { pattern: 'Must follow standard pattern.' });
  }

  onCellphoneBlur(): void {
    const control = this.form.get('Cellphone');

    if (!control) return;

    control.markAsTouched();
  }

  onDateOfBirthBlur(): void {
    const control = this.form.get('DateOfBirth');
    if (!control) return;

    const value = control.value;

    if (!value) {
      this.dateOfBirthPlaceholder = 'Date of Birth (empty)';
    } else if (!/^(19|20)\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/.test(value)) {
      this.dateOfBirthPlaceholder = 'Invalid date format';
    } else {
      this.dateOfBirthPlaceholder = 'Date of Birth (valid)';
    }
  }

  onPasswordBlur(): void {
    this.handleBlur('Password', 'passwordPlaceholder', {
      pattern: 'Must follow standard pattern.',
    });
  }

  onReEnterBlur(): void {
    this.handleBlur('ReEnter', 'reenterPlaceholder', { pattern: 'Must follow standard pattern.' });
  }
}
