import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, switchMap, catchError } from 'rxjs';
import {
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';

import { AvatarService } from '../avatarService/avatar.service';
import { environment } from '../../environments/environment';
import { User, UserExtended } from '../../types/userTypes/user.types';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  readonly endpoints = environment.endpoints;

  private currentUserSubject = new BehaviorSubject<UserExtended | null>(null);
  public currentUser$: Observable<UserExtended | null> = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private avatarService: AvatarService,
  ) {
    const savedUser = localStorage.getItem('currentUser');

    if (savedUser) {
      const user: UserExtended = JSON.parse(savedUser);
      this.currentUserSubject.next(user);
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
          validators: [Validators.pattern(/^$|^[a-zA-Z0-9 .,!?'"()&%:;|_\-\n\r]+$/)],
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
    });
  }

  setCurrentUser(user: UserExtended | null): void {
    if (user === null) {
      localStorage.removeItem('currentUser');
      this.currentUserSubject.next(null);
      return;
    }

    localStorage.setItem('currentUser', JSON.stringify(user));
    this.currentUserSubject.next(user);
  }

  clearCurrentUser(): void {
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }

  getCurrentUser(): UserExtended | null {
    return this.currentUserSubject.value;
  }

  createUser(user: User, avatarFile: File | null): Observable<any> | null {
    if (!this.isValid(user)) return null;
    if (!this.isValidAuth(user)) return null;

    const payload = { ...user };
    delete (payload as any).ID;

    if (avatarFile) {
      const maxSize = 1048576; // 1 MB

      if (avatarFile.size > maxSize) {
        alert('Avatar file size is too large! Max size is 1MB.');
        return null;
      }

      return this.avatarService.sendImageFileToServer(avatarFile).pipe(
        switchMap((res: any) => {
          const uploadedFilename = res.filename;
          payload.Avatar = uploadedFilename;

          console.log(payload);
          return this.http.post<any>(`${this.endpoints.auth.baseV1}/users`, payload).pipe(
            catchError((err) => {
              this.avatarService.deleteImageFileFromServer(uploadedFilename).subscribe();
              throw err;
            }),
          );
        }),
      );
    }

    return this.http.post<any>(`${this.endpoints.auth.baseV1}/users`, payload);
  }

  updateUser(user: UserExtended, avatarFile: File | null): Observable<any> | null {
    if (!this.isValid(user)) return null;

    const sendUpdate = (payload: Partial<User>, ID: string) => {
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

      if (avatarFile.size > maxSize) {
        alert('Avatar file size is too large! Max size is 1MB.');
        return null;
      }

      return this.avatarService.sendImageFileToServer(avatarFile).pipe(
        switchMap((res: any) => {
          const uploadedFilename = res.filename;
          const { ID, Role, CreatedDate, UpdatedDate, token, ...payload } = {
            ...user,
            Avatar: uploadedFilename,
          };
          return sendUpdate(payload, ID);
        }),
      );
    } else {
      const { ID, Role, CreatedDate, UpdatedDate, token, ...payload } = user;
      return sendUpdate(payload, ID);
    }
  }

  getPublicUserByID(userID: string): Observable<any> {
    return this.http.get<any>(`${this.endpoints.auth.baseV1}/users/public/${userID}`);
  }

  isValid(user: User): boolean {
    console.log(user);
    console.log('TEST 1:', !user.Username);
    console.log('TEST 2:', !this.validatePattern(user.Username, /^[a-zA-Z0-9]+$/));
    console.log('TEST 3:', user.Username.length < 8);
    if (
      !user.Username ||
      !this.validatePattern(user.Username, /^[a-zA-Z0-9]+$/) ||
      user.Username.length < 8
    ) {
      alert('Username is invalid. Must be alphanumeric and at least 8 characters.');
      return false;
    }

    if (!user.FirstName || !this.validatePattern(user.FirstName, /^[a-zA-Z-]+$/)) {
      alert('First Name is invalid. Only letters and hyphens allowed.');
      return false;
    }

    if (!user.LastName || !this.validatePattern(user.LastName, /^[a-zA-Z-]+$/)) {
      alert('Last Name is invalid. Only letters and hyphens allowed.');
      return false;
    }

    if (user.AddressOne && !this.validatePattern(user.AddressOne, /^[a-zA-Z0-9-. ]+$/)) {
      alert('Address One is invalid.');
      return false;
    }

    if (user.AddressTwo && !this.validatePattern(user.AddressTwo, /^[a-zA-Z0-9-. ]+$/)) {
      alert('Address Two is invalid.');
      return false;
    }

    if (user.City && !this.validatePattern(user.City, /^[a-zA-Z- ]+$/)) {
      alert('City is invalid.');
      return false;
    }

    if (user.Region && !this.validatePattern(user.Region, /^[a-zA-Z- ]+$/)) {
      alert('Region is invalid.');
      return false;
    }

    if (user.Post && !this.validatePattern(user.Post, /^[a-zA-Z0-9 ]+$/)) {
      alert('Postal code is invalid.');
      return false;
    }

    if (user.Country && !this.validatePattern(user.Country, /^[a-zA-Z ]+$/)) {
      alert('Country is invalid.');
      return false;
    }

    if (!user.EMail || !this.validateEmail(user.EMail)) {
      alert('Email is invalid.');
      return false;
    }

    if (user.Cellphone && !this.validatePattern(user.Cellphone, /^\+[0-9]{7,15}$/)) {
      alert('Cellphone is invalid. Must start with + and be 7-15 digits.');
      return false;
    }

    if (user.CellphoneRegion && !this.validatePattern(user.CellphoneRegion, /^[A-Z]{2}$/)) {
      alert('Cellphone region is invalid. Must be 2 uppercase letters.');
      return false;
    }

    if (user.DateOfBirth && !this.validateDate(user.DateOfBirth)) {
      alert('Date of Birth is invalid. Format: YYYY-MM-DD');
      return false;
    }

    if (user.UserBio && !this.validatePattern(user.UserBio, /^[a-zA-Z0-9 .,!?'"()&%:;_\-\n\r]+$/)) {
      alert('User bio contains invalid characters.');
      return false;
    }

    return true;
  }

  isValidAuth(user: User): boolean {
    if (!user.Password || user.Password.trim() === '') {
      alert('Password is required.');
      return false;
    }

    if (!user.ReEnter || user.ReEnter.trim() === '') {
      alert('Re-enter password is required.');
      return false;
    }

    if (!this.validatePattern(user.Password, /^((?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,30})$/)) {
      alert('Password is invalid. Must be 8-30 characters with uppercase, lowercase, and number.');
      return false;
    }

    if (!this.validatePattern(user.ReEnter, /^((?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,30})$/)) {
      alert('Re-entered password is invalid.');
      return false;
    }

    if (user.Password !== user.ReEnter) {
      alert('Passwords must match.');
      return false;
    }

    return true;
  }

  private validatePattern(value: string, pattern: RegExp): boolean {
    return pattern.test(value);
  }

  private validateEmail(email: string): boolean {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email);
  }

  private validateDate(dateString: string): boolean {
    const regex = /^(19|20)\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/;
    return regex.test(dateString);
  }

  dateValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (!value) return null;

    if (value instanceof Date) return null;

    const regex = /^(19|20)\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/;

    return regex.test(value) ? null : { pattern: true };
  }
}
