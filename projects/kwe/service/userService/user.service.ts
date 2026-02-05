import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, switchMap } from 'rxjs';
import {
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';

import { AvatarService } from '../avatarService/avatar.service';

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  readonly endpoints = environment.endpoints;

  private currentUserSubject = new BehaviorSubject<FormGroup | null>(null);

  public currentUser$: Observable<FormGroup | null> = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private avatarService: AvatarService,
  ) {
    const savedUser = localStorage.getItem('currentUser');

    if (savedUser) {
      const data = JSON.parse(savedUser);

      const userForm = this.formBuilder();

      userForm.patchValue(data);

      this.currentUserSubject.next(userForm);
    }
  }

  formBuilder(): FormGroup {
    const fb = new FormBuilder();

    return fb.group({
      ID: [''],
      Avatar: [''],
      UserBio: [
        '',
        {
          validators: [Validators.pattern(/^$|^[a-zA-Z0-9 .,!?'"()&%:;_\-\n\r]+$/)],
          updateOn: 'blur',
        },
      ],
      Username: [
        '',
        {
          validators: [
            Validators.required,
            Validators.pattern('^[a-zA-Z0-9]+$'),
            Validators.minLength(8),
          ],
          updateOn: 'blur',
        },
      ],
      FirstName: [
        '',
        { validators: [Validators.required, Validators.pattern('^[a-zA-Z-]+$')], updateOn: 'blur' },
      ],
      LastName: [
        '',
        { validators: [Validators.required, Validators.pattern('^[a-zA-Z-]+$')], updateOn: 'blur' },
      ],
      AddressOne: [
        '',
        { validators: [Validators.pattern('^$|^[a-zA-Z0-9-. ]+$')], updateOn: 'blur' },
      ],
      AddressTwo: [
        '',
        { validators: [Validators.pattern('^$|^[a-zA-Z0-9-. ]+$')], updateOn: 'blur' },
      ],
      City: ['', { validators: [Validators.pattern('^$|^[a-zA-Z- ]+$')], updateOn: 'blur' }],
      Region: ['', { validators: [Validators.pattern('^$|^[a-zA-Z- ]+$')], updateOn: 'blur' }],
      Post: ['', { validators: [Validators.pattern('^$|^[a-zA-Z0-9 ]+$')], updateOn: 'blur' }],
      Country: ['', { validators: [Validators.pattern('^$|^[a-zA-Z ]+$')], updateOn: 'blur' }],
      EMail: ['', { validators: [Validators.required, Validators.email], updateOn: 'blur' }],
      Cellphone: ['', { validators: [Validators.pattern(/^\+[0-9]{7,15}$/)], updateOn: 'blur' }],
      CellphoneRegion: [
        '',
        { validators: [Validators.pattern(/^$|^[A-Z]{2}$/)], updateOn: 'blur' },
      ],
      DateOfBirth: ['', { validators: [this.dateValidator], updateOn: 'blur' }],
      Password: [
        '',
        {
          validators: [Validators.pattern('^((?=.*\\d)(?=.*[a-z])(?=.*[A-Z]).{8,30})$')],
          updateOn: 'blur',
        },
      ],
      ReEnter: [
        '',
        {
          validators: [Validators.pattern('^((?=.*\\d)(?=.*[a-z])(?=.*[A-Z]).{8,30})$')],
          updateOn: 'blur',
        },
      ],
    });
  }

  toForm(user: any): FormGroup {
    const fb = new FormBuilder();

    return fb.group({
      ID: [user.ID],
      Avatar: [user.Avatar],
      UserBio: [user.UserBio],
      Username: [user.Username],
      FirstName: [user.FirstName],
      LastName: [user.LastName],
      AddressOne: [user.AddressOne],
      AddressTwo: [user.AddressTwo],
      City: [user.City],
      Region: [user.Region],
      Post: [user.Post],
      Country: [user.Country],
      EMail: [user.EMail],
      Cellphone: [user.Cellphone],
      CellphoneRegion: [user.CellphoneRegion],
      DateOfBirth: [user.DateOfBirth],
      Role: [user.Role],
    });
  }

  setCurrentUser(userForm: FormGroup | null): void {
    if (userForm === null) {
      localStorage.removeItem('currentUser');

      this.currentUserSubject.next(null);

      return;
    }

    localStorage.setItem('currentUser', JSON.stringify(userForm.getRawValue()));

    this.currentUserSubject.next(userForm);
  }

  clearCurrentUser() {
    localStorage.removeItem('currentUser');

    this.currentUserSubject.next(null);
  }

  getCurrentUser(): FormGroup | null {
    return this.currentUserSubject.value;
  }

  createUser(form: FormGroup, avatarFile: File | null): Observable<any> | null {
    if (!form.dirty && !avatarFile) {
      console.warn('No changes to update');
      return null;
    }

    if (!this.isValid(form)) return null;

    if (!this.isValidAuth(form)) return null;

    const formData = form.getRawValue();
    delete formData.ID;

    if (avatarFile) {
      const maxSize = 1048576; // 1 MB

      if (avatarFile.size > maxSize) {
        alert('Avatar file size is too large! Max size is 1MB.');
        return null;
      }

      return this.avatarService.sendImageFileToServer(avatarFile).pipe(
        switchMap((res: any) => {
          const uploadedFilename = res.file.filename;

          form.get('Avatar')?.setValue(uploadedFilename);
          const payload = form.getRawValue();
          delete payload.ID;

          return this.http.post<any>(`${this.endpoints.auth.baseV1}/users`, payload);
        }),
      );
    }

    return this.http.post<any>(`${this.endpoints.auth.baseV1}/users`, formData);
  }

  updateUser(form: FormGroup, avatarFile: File | null): Observable<any> | null {
    if (!this.isValid(form)) return null;

    const sendUpdate = (payload: any, ID: string) => {
      if (
        !payload.Password ||
        payload.Password.trim() === '' ||
        !payload.ReEnter ||
        payload.ReEnter.trim() === ''
      ) {
        delete payload.Password;
        delete payload.ReEnter;
      }

      return this.http.put<any>(`${this.endpoints.auth.baseV1}/users/${ID}`, payload);
    };

    if (avatarFile) {
      const maxSize = 1048576;

      if (avatarFile?.size > maxSize) {
        alert('Avatar file size is too large! Max size is 1MB.');

        return null;
      }

      return this.avatarService.sendImageFileToServer(avatarFile).pipe(
        switchMap((res: any) => {
          const uploadedFilename = res.file.filename;

          form.get('Avatar')?.setValue(uploadedFilename);

          const { ID, ...payload } = form.getRawValue();

          return sendUpdate(payload, ID);
        }),
      );
    } else {
      const { ID, ...payload } = form.getRawValue();

      return sendUpdate(payload, ID);
    }
  }

  getPublicUserByID(userID: string): Observable<any> {
    return this.http.get<any>(`${this.endpoints.auth.baseV1}/users/public/${userID}`);
  }

  isDirty(validateThis: FormGroup): Boolean {
    if (!validateThis.dirty) {
      alert('Username, First Name, Last Name, EMail, and Password required.');

      return false;
    }

    if (!validateThis.get('Username')?.dirty) {
      alert('Username, First Name, Last Name, EMail, and Password required.');

      return false;
    } else if (!validateThis.get('FirstName')?.dirty) {
      alert('Username, First Name, Last Name, EMail, and Password required.');

      return false;
    } else if (!validateThis.get('LastName')?.dirty) {
      alert('Username, First Name, Last Name, EMail, and Password required.');

      return false;
    } else if (!validateThis.get('EMail')?.dirty) {
      alert('Username, First Name, Last Name, EMail, and Password required.');

      return false;
    }

    return true;
  }

  isValid(validateThis: FormGroup): Boolean {
    if (!validateThis.get('Username')?.valid) {
      alert('Username is invalid.');

      return false;
    } else if (!validateThis.get('FirstName')?.valid) {
      alert('First Name is invalid.');

      return false;
    } else if (!validateThis.get('LastName')?.valid) {
      alert('Last Name is invalid.');

      return false;
    } else if (!validateThis.get('AddressOne')?.valid) {
      alert('Address One is invalid.');

      return false;
    } else if (!validateThis.get('AddressTwo')?.valid) {
      alert('AddressTwo is invalid.');

      return false;
    } else if (!validateThis.get('City')?.valid) {
      alert('City is invalid.');

      return false;
    } else if (!validateThis.get('Region')?.valid) {
      alert('Region is invalid.');

      return false;
    } else if (!validateThis.get('Post')?.valid) {
      alert('Post is invalid.');

      return false;
    } else if (!validateThis.get('Country')?.valid) {
      alert('Country is invalid.');

      return false;
    } else if (!validateThis.get('EMail')?.valid) {
      alert('EMail is invalid.');

      return false;
    } else if (!validateThis.get('Cellphone')?.valid) {
      alert('Cellphone is invalid.');

      return false;
    } else if (!validateThis.get('CellphoneRegion')?.valid) {
      alert('CellphoneRegion is invalid.');

      return false;
    } else if (!validateThis.get('DateOfBirth')?.valid) {
      alert('Date Of Birth is invalid.');

      return false;
    } else if (!validateThis.get('UserBio')?.valid) {
      alert('You re-entered your password wrong.');

      return false;
    }

    return true;
  }

  isValidAuth(validateThis: FormGroup): Boolean {
    if (!validateThis.get('Password')?.value) {
      alert('Username, First Name, Last Name, EMail, and Password required.');

      return false;
    } else if (!validateThis.get('ReEnter')?.value) {
      alert('Username, First Name, Last Name, EMail, and Password required.');

      return false;
    }

    if (!validateThis.get('Password')?.valid) {
      alert('Password is invalid.');

      return false;
    } else if (!validateThis.get('ReEnter')?.valid) {
      alert('You re-entered your password wrong.');

      return false;
    }

    if (
      validateThis.get('ReEnter')?.getRawValue() !== validateThis.get('Password')?.getRawValue()
    ) {
      alert('Passwords must match.');

      return false;
    }

    return true;
  }

  dateValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (!value) return null;

    if (value instanceof Date) return null;

    const regex = /^(19|20)\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/;

    return regex.test(value) ? null : { pattern: true };
  }
}
