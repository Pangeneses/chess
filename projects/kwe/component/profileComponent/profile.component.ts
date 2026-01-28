import { CommonModule } from '@angular/common';
import { Component, OnInit, AfterViewInit, Output, ViewChild, ElementRef, EventEmitter } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { UserService } from '../../service/userService/user.service';
import { AvatarService } from '../../service/avatarService/avatar.service';

import { PhoneComponent } from '../phoneComponent/phone.component';

import { environment } from '../../../kwe/environments/environment';

@Component({
  selector: 'lib-component-profile',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    PhoneComponent
  ],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit, AfterViewInit {

  form: FormGroup;

  currentUser: FormGroup | null = null;

  @ViewChild(PhoneComponent) phone!: PhoneComponent;

  constructor(
    private userService: UserService,
    private avatarService: AvatarService
  ) {
    this.form = userService.formBuilder();
  }

  ngOnInit(): void {

    this.userService.currentUser$.subscribe((importForm) => {

      if (
        !importForm ||
        Object.keys(importForm.value || {}).length === 0 ||
        importForm.get('UserName')?.value === null ||
        importForm.get('UserName')?.value === ''
      ) {

        console.log('ℹ️ No current user detected — loading empty profile form.');

        this.currentUser = null;
        this.form = this.userService.formBuilder();

        this.avatarFile = null;
        this.avatarURL = environment.endpoints.auth.public + '/camera.webp';

        if (this.phone) this.phone.setValue('CA', '');

        return;

      }

      if (this.currentUser && this.currentUser === importForm) {

        console.log('⚠️ Duplicate importForm ignored.');

        return;

      }

      this.currentUser = importForm;
      this.form.patchValue(importForm.value);

      if (importForm.get('Avatar')?.value !== '') {

        this.avatarURL = `${environment.endpoints.auth.public}/${importForm.get('Avatar')?.value}`;

      }

      const dobValue = importForm.get('DateOfBirth')?.value;

      if (dobValue) {

        const formattedDOB = dobValue.substring(0, 10);
        this.form.get('DateOfBirth')?.setValue(formattedDOB, { emitEvent: false });

      }

      const rawPhone: string = importForm.get('Cellphone')?.value || '';
      const region: string = importForm.get('CellphoneRegion')?.value || 'CA';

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

  avatarFile: File | null = null;
  avatarURL = '../../assets/camera.webp';

  @Output() notify = new EventEmitter<void>();

  private buildSendForm(): FormGroup {

    const sendForm = this.userService.formBuilder();

    sendForm.patchValue(this.form.getRawValue());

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

    console.log(this.buildSendForm());

    const sendForm = this.buildSendForm();
    const avatarBak = sendForm.get('Avatar')?.value;

    const currentUser = this.userService.getCurrentUser();
    const hasUser = !!currentUser?.get('ID')?.value;

    console.log(sendForm);

    const request$ = hasUser
      ? this.userService.updateUser(sendForm, this.avatarFile)
      : this.userService.createUser(sendForm, this.avatarFile);

    if (!request$) return;

    request$.subscribe({
      next: (res) => {

        console.log(`✅ ${hasUser ? 'Update' : 'Create'} user success`, res);

        if (hasUser && this.avatarFile) {
          this.avatarService.deleteImageFileFromServer(avatarBak).subscribe({
            next: (res) => console.log('✅ Old avatar deleted', res),
            error: (err) => console.error('❌ Delete old avatar error', err),
          });
        }

        this.userService.setCurrentUser(
          this.userService.toForm(res.user)
        );

        this.notify.emit();
      },
      error: (err) => {
        console.error(`❌ ${hasUser ? 'PUT' : 'POST'} error`, err);
      },
    });

  }

  onDelete() {

    this.notify.emit();

  }

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  onFileSelectTriggered(): void {

    this.fileInput.nativeElement.click();

  }

  onFileSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {

      this.avatarFile = input.files[0];

      const reader = new FileReader();

      reader.onload = () => this.avatarURL = reader.result as string;

      reader.readAsDataURL(this.avatarFile);

    }

  }

  private handleBlur(field: string, placeholderProp: string, messages: Record<string, string>): void {

    const control = this.form.get(field);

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

  userBioPlaceholder = 'User Bio';
  userNamePlaceholder = 'UserName';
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

  onUserBioBlur(): void {

    this.handleBlur('UserBio', 'userBioPlaceholder', { pattern: 'Must follow standard pattern.' });

  }

  onUserNameBlur(): void {

    this.handleBlur('UserName', 'userNamePlaceholder', {
      required: 'UserName is required',
      minlength: 'At least 8 characters',
      pattern: 'Must follow standard UserName pattern a-zA-Z0-9.'
    });

  }

  onFirstNameBlur(): void {

    this.handleBlur('FirstName', 'firstNamePlaceholder', {
      required: 'First Name is required',
      pattern: 'Must follow standard pattern a-z A-Z.'
    });

  }

  onLastNameBlur(): void {

    this.handleBlur('LastName', 'lastNamePlaceholder', {
      required: 'Last Name is required',
      pattern: 'Must follow standard pattern a-z A-Z.'
    });

  }

  onAddressOneBlur(): void {

    this.handleBlur('AddressOne', 'addressOnePlaceholder', { pattern: 'Must follow standard pattern.' });

  }

  onAddressTwoBlur(): void {

    this.handleBlur('AddressTwo', 'addressTwoPlaceholder', { pattern: 'Must follow standard pattern.' });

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

    this.handleBlur('Password', 'passwordPlaceholder', { pattern: 'Must follow standard pattern.' });

  }

  onReEnterBlur(): void {

    this.handleBlur('ReEnter', 'reenterPlaceholder', { pattern: 'Must follow standard pattern.' });

  }

}
