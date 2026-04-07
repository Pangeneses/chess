import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map, switchMap, catchError } from 'rxjs';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';

import { environment } from '../../../environments/environment';

import { Enterprise, EnterpriseExtended } from '../../../types/pageTypes/enterpriseTypes/enterprise.types';

@Injectable({
  providedIn: 'root',
})
export class EnterpriseService {
  readonly Enterprise_API = environment.endpoints.authorize.baseV1 + '/Enterprises';

  private currentEnterpriseSubject = new BehaviorSubject<EnterpriseExtended | null>(null);
  public currentEnterprise$: Observable<EnterpriseExtended | null> = this.currentEnterpriseSubject.asObservable();

  constructor(private http: HttpClient) {
    const savedEnterprise = localStorage.getItem('currentEnterprise');

    if (savedEnterprise) {
      const Enterprise: EnterpriseExtended = JSON.parse(savedEnterprise);
      this.currentEnterpriseSubject.next(Enterprise);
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

  toForm(Enterprise: any): FormGroup {
    const fb = new FormBuilder();

    return fb.group({
      ID: [Enterprise.ID],
      Avatar: [Enterprise.Avatar],
      EnterpriseBio: [Enterprise.EnterpriseBio],
      Enterprisename: [Enterprise.Enterprisename],
      FirstName: [Enterprise.FirstName],
      LastName: [Enterprise.LastName],
      AddressOne: [Enterprise.AddressOne],
      AddressTwo: [Enterprise.AddressTwo],
      City: [Enterprise.City],
      Region: [Enterprise.Region],
      Post: [Enterprise.Post],
      Country: [Enterprise.Country],
      EMail: [Enterprise.EMail],
      Cellphone: [Enterprise.Cellphone],
      CellphoneRegion: [Enterprise.CellphoneRegion],
      DateOfBirth: [Enterprise.DateOfBirth],
    });
  }

  setCurrentEnterprise(Enterprise: EnterpriseExtended | null): void {
    if (Enterprise === null) {
      localStorage.removeItem('currentEnterprise');
      this.currentEnterpriseSubject.next(null);
      return;
    }

    localStorage.setItem('currentEnterprise', JSON.stringify(Enterprise));
    this.currentEnterpriseSubject.next(Enterprise);
  }

  clearCurrentEnterprise(): void {
    localStorage.removeItem('currentEnterprise');
    this.currentEnterpriseSubject.next(null);
  }

  getCurrentEnterprise(): EnterpriseExtended | null {
    return this.currentEnterpriseSubject.value;
  }

  createEnterprise(Enterprise: Enterprise, avatarFile: File | null): Observable<any> | null {
    if (!this.isValid(Enterprise)) return null;

    const payload = { ...Enterprise };
    delete (payload as any).ID;

    return this.http.post<any>(`${this.Enterprise_API}`, payload);
  }

  updateEnterprise(Enterprise: EnterpriseExtended): Observable<any> | null {
    if (!this.isValid(Enterprise)) return null;

    const sendUpdate = (payload: Partial<Enterprise>, ID: string) => {
      return this.http.put<any>(`${this.Enterprise_API}/${ID}`, payload);
    };

    const { ID, CreatedDate, UpdatedDate, ...payload } = Enterprise;
    return sendUpdate(payload, ID);
  }

  getEnterpriseByID(id: string): Observable<any> {
    return this.http.get(`${this.Enterprise_API}/${id}`).pipe(map((response: any) => response.Enterprise));
  }

  isValid(Enterprise: Enterprise): boolean {
    if (!Enterprise.FirstName || !this.validatePattern(Enterprise.FirstName, /^[a-zA-Z-]+$/)) {
      alert('First Name is invalid. Only letters and hyphens allowed.');
      return false;
    }

    if (!Enterprise.LastName || !this.validatePattern(Enterprise.LastName, /^[a-zA-Z-]+$/)) {
      alert('Last Name is invalid. Only letters and hyphens allowed.');
      return false;
    }

    if (Enterprise.AddressOne && !this.validatePattern(Enterprise.AddressOne, /^[a-zA-Z0-9-. ]+$/)) {
      alert('Address One is invalid.');
      return false;
    }

    if (Enterprise.AddressTwo && !this.validatePattern(Enterprise.AddressTwo, /^[a-zA-Z0-9-. ]+$/)) {
      alert('Address Two is invalid.');
      return false;
    }

    if (Enterprise.City && !this.validatePattern(Enterprise.City, /^[a-zA-Z- ]+$/)) {
      alert('City is invalid.');
      return false;
    }

    if (Enterprise.Region && !this.validatePattern(Enterprise.Region, /^[a-zA-Z- ]+$/)) {
      alert('Region is invalid.');
      return false;
    }

    if (Enterprise.Post && !this.validatePattern(Enterprise.Post, /^[a-zA-Z0-9 ]+$/)) {
      alert('Postal code is invalid.');
      return false;
    }

    if (Enterprise.Country && !this.validatePattern(Enterprise.Country, /^[a-zA-Z ]+$/)) {
      alert('Country is invalid.');
      return false;
    }

    if (!Enterprise.EMail || !this.validateEmail(Enterprise.EMail)) {
      alert('Email is invalid.');
      return false;
    }

    if (Enterprise.Cellphone && !this.validatePattern(Enterprise.Cellphone, /^\+[0-9]{7,15}$/)) {
      alert('Cellphone is invalid. Must start with + and be 7-15 digits.');
      return false;
    }

    if (Enterprise.CellphoneRegion && !this.validatePattern(Enterprise.CellphoneRegion, /^[A-Z]{2}$/)) {
      alert('Cellphone region is invalid. Must be 2 uppercase letters.');
      return false;
    }

    if (Enterprise.DateOfBirth && !this.validateDate(Enterprise.DateOfBirth)) {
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
