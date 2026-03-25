import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map, switchMap, catchError } from 'rxjs';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';

import { environment } from '../../../environments/environment';

import { Profile, ProfileExtended } from '../../../types/pageTypes/profileTypes/profile.types';

@Injectable({
  providedIn: 'root',
})
export class ProfilePageService {
  readonly Profile_API = environment.endpoints.auth.baseV1 + '/Profiles';

  private currentProfileSubject = new BehaviorSubject<ProfileExtended | null>(null);
  public currentProfile$: Observable<ProfileExtended | null> = this.currentProfileSubject.asObservable();

  constructor(private http: HttpClient) {
    const savedProfile = localStorage.getItem('currentProfile');

    if (savedProfile) {
      const Profile: ProfileExtended = JSON.parse(savedProfile);
      this.currentProfileSubject.next(Profile);
    }
  }

  formBuilder(): FormGroup {
    const fb = new FormBuilder();

    return fb.group({
      ID: [''],
      FirstName: ['', { validators: [Validators.required, Validators.pattern('^[a-zA-Z-]+$')], updateOn: 'blur' }],
      LastName: ['', { validators: [Validators.required, Validators.pattern('^[a-zA-Z-]+$')], updateOn: 'blur' }],
      AddressOne: ['', { validators: [Validators.pattern('^$|^[a-zA-Z0-9-. ]+$')], updateOn: 'blur' }],
      AddressTwo: ['', { validators: [Validators.pattern('^$|^[a-zA-Z0-9-. ]+$')], updateOn: 'blur' }],
      City: ['', { validators: [Validators.pattern('^$|^[a-zA-Z- ]+$')], updateOn: 'blur' }],
      Region: ['', { validators: [Validators.pattern('^$|^[a-zA-Z- ]+$')], updateOn: 'blur' }],
      Post: ['', { validators: [Validators.pattern('^$|^[a-zA-Z0-9 ]+$')], updateOn: 'blur' }],
      Country: ['', { validators: [Validators.pattern('^$|^[a-zA-Z ]+$')], updateOn: 'blur' }],
      EMail: ['', { validators: [Validators.required, Validators.email], updateOn: 'blur' }],
      Phone: ['', { validators: [Validators.pattern(/^\+[0-9]{7,15}$/)], updateOn: 'blur' }],
      Cellphone: ['', { validators: [Validators.pattern(/^\+[0-9]{7,15}$/)], updateOn: 'blur' }],
      CellphoneRegion: ['', { validators: [Validators.pattern(/^$|^[A-Z]{2}$/)], updateOn: 'blur' }],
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

  toForm(Profile: any): FormGroup {
    const fb = new FormBuilder();

    return fb.group({
      ID: [Profile.ID],
      Avatar: [Profile.Avatar],
      ProfileBio: [Profile.ProfileBio],
      Profilename: [Profile.Profilename],
      FirstName: [Profile.FirstName],
      LastName: [Profile.LastName],
      AddressOne: [Profile.AddressOne],
      AddressTwo: [Profile.AddressTwo],
      City: [Profile.City],
      Region: [Profile.Region],
      Post: [Profile.Post],
      Country: [Profile.Country],
      EMail: [Profile.EMail],
      Cellphone: [Profile.Cellphone],
      CellphoneRegion: [Profile.CellphoneRegion],
      DateOfBirth: [Profile.DateOfBirth],
    });
  }

  setCurrentProfile(Profile: ProfileExtended | null): void {
    if (Profile === null) {
      localStorage.removeItem('currentProfile');
      this.currentProfileSubject.next(null);
      return;
    }

    localStorage.setItem('currentProfile', JSON.stringify(Profile));
    this.currentProfileSubject.next(Profile);
  }

  clearCurrentProfile(): void {
    localStorage.removeItem('currentProfile');
    this.currentProfileSubject.next(null);
  }

  getCurrentProfile(): ProfileExtended | null {
    return this.currentProfileSubject.value;
  }

  createProfile(Profile: Profile, avatarFile: File | null): Observable<any> | null {
    if (!this.isValid(Profile)) return null;

    const payload = { ...Profile };
    delete (payload as any).ID;

    return this.http.post<any>(`${this.Profile_API}`, payload);
  }

  updateProfile(Profile: ProfileExtended): Observable<any> | null {
    if (!this.isValid(Profile)) return null;

    const sendUpdate = (payload: Partial<Profile>, ID: string) => {
      return this.http.put<any>(`${this.Profile_API}/${ID}`, payload);
    };

    const { ID, CreatedDate, UpdatedDate, ...payload } = Profile;
    return sendUpdate(payload, ID);
  }

  getProfileByID(id: string): Observable<any> {
    return this.http.get(`${this.Profile_API}/${id}`).pipe(map((response: any) => response.Profile));
  }

  isValid(Profile: Profile): boolean {
    if (!Profile.FirstName || !this.validatePattern(Profile.FirstName, /^[a-zA-Z-]+$/)) {
      alert('First Name is invalid. Only letters and hyphens allowed.');
      return false;
    }

    if (!Profile.LastName || !this.validatePattern(Profile.LastName, /^[a-zA-Z-]+$/)) {
      alert('Last Name is invalid. Only letters and hyphens allowed.');
      return false;
    }

    if (Profile.AddressOne && !this.validatePattern(Profile.AddressOne, /^[a-zA-Z0-9-. ]+$/)) {
      alert('Address One is invalid.');
      return false;
    }

    if (Profile.AddressTwo && !this.validatePattern(Profile.AddressTwo, /^[a-zA-Z0-9-. ]+$/)) {
      alert('Address Two is invalid.');
      return false;
    }

    if (Profile.City && !this.validatePattern(Profile.City, /^[a-zA-Z- ]+$/)) {
      alert('City is invalid.');
      return false;
    }

    if (Profile.Region && !this.validatePattern(Profile.Region, /^[a-zA-Z- ]+$/)) {
      alert('Region is invalid.');
      return false;
    }

    if (Profile.Post && !this.validatePattern(Profile.Post, /^[a-zA-Z0-9 ]+$/)) {
      alert('Postal code is invalid.');
      return false;
    }

    if (Profile.Country && !this.validatePattern(Profile.Country, /^[a-zA-Z ]+$/)) {
      alert('Country is invalid.');
      return false;
    }

    if (!Profile.EMail || !this.validateEmail(Profile.EMail)) {
      alert('Email is invalid.');
      return false;
    }

    if (Profile.Cellphone && !this.validatePattern(Profile.Cellphone, /^\+[0-9]{7,15}$/)) {
      alert('Cellphone is invalid. Must start with + and be 7-15 digits.');
      return false;
    }

    if (Profile.CellphoneRegion && !this.validatePattern(Profile.CellphoneRegion, /^[A-Z]{2}$/)) {
      alert('Cellphone region is invalid. Must be 2 uppercase letters.');
      return false;
    }

    if (Profile.DateOfBirth && !this.validateDate(Profile.DateOfBirth)) {
      alert('Date of Birth is invalid. Format: YYYY-MM-DD');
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
