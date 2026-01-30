import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, switchMap } from 'rxjs';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

import { Performer } from 'src/app/types/performerTypes/performer.types';

import { environment } from '@kwe/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PerformerService {

  readonly endpoints = environment.endpoints;
  private readonly STORAGE_KEY = 'currentPerformers';

  private performersSubject = new BehaviorSubject<Performer[]>([]);
  public readonly currentPerformers$ = this.performersSubject.asObservable();

  private currentPerformerSubject = new BehaviorSubject<FormGroup | null>(null);
  public currentPerformer$: Observable<FormGroup | null> = this.currentPerformerSubject.asObservable();

  private activeContextKey = '';

  constructor(private http: HttpClient) {
    this.restore();
    this.restoreCurrentPerformer();
  }

  /* ---------- persistence ---------- */

  private restore(): void {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        this.performersSubject.next(parsed);
      }
    } catch (e) {
      console.error('Failed to parse savedPerformers:', e);
    }
  }

  private persist(list: Performer[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list.slice(0, 500)));
  }

  private restoreCurrentPerformer(): void {
    const savedPerformer = localStorage.getItem('currentPerformer');

    if (savedPerformer) {
      const data = JSON.parse(savedPerformer);
      const performerForm = this.formBuilder();
      performerForm.patchValue(data);
      this.currentPerformerSubject.next(performerForm);
    }
  }

  /* ---------- form builder ---------- */

  formBuilder(): FormGroup {
    const fb = new FormBuilder();

    return fb.group({
      ID: [''],
      PerformerAvatar: ['', { 
        validators: [
          Validators.required,
          Validators.pattern('^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.(jpg|webp)$')
        ]
      }],
      PerformerBio: ['', { 
        validators: [
          Validators.required,
          Validators.pattern('^[a-zA-Z0-9 .,!?\'"()&%:;_\\-\\n\\r]+$')
        ]
      }],
      PerformerBioVideo: ['', { 
        validators: [
          Validators.required,
          Validators.pattern('^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.(mp4)$')
        ]
      }],
      PerformerTag: ['', { 
        validators: [
          Validators.required, 
          Validators.pattern('^[a-zA-Z0-9]+$'), 
          Validators.minLength(3),
          Validators.maxLength(50)
        ], 
        updateOn: 'blur' 
      }],
      PerformerFirstName: ['', { 
        validators: [
          Validators.required,
          Validators.pattern('^[a-zA-Z-]+$'),
          Validators.minLength(1),
          Validators.maxLength(50)
        ], 
        updateOn: 'blur' 
      }],
      PerformerLastName: ['', { 
        validators: [
          Validators.required,
          Validators.pattern('^[a-zA-Z-]+$'),
          Validators.minLength(1),
          Validators.maxLength(50)
        ], 
        updateOn: 'blur' 
      }],
      PerformerAddressOne: ['', { 
        validators: [
          Validators.required,
          Validators.pattern('^[a-zA-Z0-9-. ]+$'),
          Validators.maxLength(200)
        ]
      }],
      PerformerAddressTwo: ['', { 
        validators: [
          Validators.pattern('^[a-zA-Z0-9-. ]+$'),
          Validators.maxLength(200)
        ]
      }],
      PerformerCity: ['', { 
        validators: [
          Validators.required,
          Validators.pattern('^[a-zA-Z- ]+$'),
          Validators.maxLength(100)
        ]
      }],
      PerformerRegion: ['', { 
        validators: [
          Validators.required,
          Validators.pattern('^[a-zA-Z- ]+$'),
          Validators.maxLength(100)
        ]
      }],
      PerformerPostalCode: ['', { 
        validators: [
          Validators.required,
          Validators.pattern('^[a-zA-Z0-9 ]+$'),
          Validators.maxLength(20)
        ]
      }],
      PerformerCountry: ['', { 
        validators: [
          Validators.required,
          Validators.pattern('^[a-zA-Z- ]+$'),
          Validators.maxLength(100)
        ]
      }],
      PerformerEMail: ['', { 
        validators: [Validators.required, Validators.email], 
        updateOn: 'blur' 
      }],
      PerformerCellphone: ['', { 
        validators: [
          Validators.required,
          Validators.pattern('^\\+[0-9]{7,15}$')
        ]
      }],
      PerformerCellphoneRegion: [''],
      PerformerDateOfBirth: ['', { validators: [Validators.required] }],
      PerformerPassword: ['', { 
        validators: [
          Validators.pattern('^[a-zA-Z0-9!@#$%^&*()]+$'),
          Validators.minLength(8),
          Validators.maxLength(30)
        ], 
        updateOn: 'blur' 
      }],
      PerformerReEnter: ['', { 
        validators: [
          Validators.pattern('^[a-zA-Z0-9!@#$%^&*()]+$'),
          Validators.minLength(8),
          Validators.maxLength(30)
        ], 
        updateOn: 'blur' 
      }],
      PerformerLegal: ['', { 
        validators: [
          Validators.required,
          Validators.pattern('^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.(png)$')
        ]
      }],
      PerformerRole: ['Performer'],
      PerformerCreatedDate: ['']
    });
  }

  toForm(performer: any): FormGroup {
    const fb = new FormBuilder();

    return fb.group({
      ID: [performer.ID],
      PerformerTag: [performer.PerformerTag],
      PerformerFirstName: [performer.PerformerFirstName],
      PerformerLastName: [performer.PerformerLastName],
      PerformerBio: [performer.PerformerBio],
      PerformerAvatar: [performer.PerformerAvatar],
      PerformerCreatedDate: [performer.PerformerCreatedDate],
      PerformerCountry: [performer.PerformerCountry],
      PerformerCellphoneRegion: [performer.PerformerCellphoneRegion]
    });
  }

  /* ---------- current performer state ---------- */

  setCurrentPerformer(performerForm: FormGroup | null): void {
    if (performerForm === null) {
      localStorage.removeItem('currentPerformer');
      this.currentPerformerSubject.next(null);
      return;
    }

    localStorage.setItem('currentPerformer', JSON.stringify(performerForm.getRawValue()));
    this.currentPerformerSubject.next(performerForm);
  }

  clearCurrentPerformer(): void {
    localStorage.removeItem('currentPerformer');
    this.currentPerformerSubject.next(null);
  }

  getCurrentPerformer(): FormGroup | null {
    return this.currentPerformerSubject.value;
  }

  /* ---------- state ---------- */

  getCurrentPerformers(): Performer[] {
    return this.performersSubject.value;
  }

  clearCurrentPerformers(): void {
    this.activeContextKey = '';
    localStorage.removeItem(this.STORAGE_KEY);
    this.performersSubject.next([]);
  }

  resetForContext(key: string): void {
    if (key !== this.activeContextKey) {
      this.activeContextKey = key;
      this.performersSubject.next([]);
      localStorage.removeItem(this.STORAGE_KEY);
    }
  }

  /* ---------- dedupe merge ---------- */

  private mergePerformers(incoming: Performer[]): void {
    const map = new Map<string, Performer>();

    this.performersSubject.value.forEach(p =>
      map.set(p.ID, p)
    );

    incoming.forEach(p =>
      map.set(p.ID, p)
    );

    const merged = Array.from(map.values());
    this.persist(merged);
    this.performersSubject.next(merged);
  }

  /* ---------- API calls ---------- */

  createPerformer(form: FormGroup, avatarFile: File | null, legalFile: File | null): Observable<any> | null {
    if (!form.dirty) {
      console.warn('No changes to save');
      return null;
    }

    if (!this.isValid(form)) return null;
    if (!this.isValidAuth(form)) return null;

    if (!avatarFile) {
      alert('Avatar file required.');
      return null;
    }

    if (!legalFile) {
      alert('Legal document required.');
      return null;
    }

    // Upload avatar first, then legal, then create performer
    return this.uploadAvatar(avatarFile).pipe(
      switchMap((avatarRes: any) => {
        form.get('PerformerAvatar')?.setValue(avatarRes.filename);
        return this.uploadLegal(legalFile!);
      }),
      switchMap((legalRes: any) => {
        form.get('PerformerLegal')?.setValue(legalRes.filename);
        
        const formData = form.getRawValue();
        delete formData.ID;

        return this.http.post<any>(`${this.endpoints.auth.baseV1}/performer`, formData);
      })
    );
  }

  loginPerformer(form: FormGroup): Observable<any> | null {
    if (!this.isValidLogin(form)) return null;

    const payload = {
      PerformerTag: form.get('PerformerTag')?.value,
      PerformerPassword: form.get('PerformerPassword')?.value
    };

    return this.http.post<any>(`${this.endpoints.auth.baseV1}/performer/login`, payload);
  }

  updatePerformer(form: FormGroup, avatarFile: File | null): Observable<any> | null {
    if (!this.isValid(form)) return null;

    const sendUpdate = (payload: any, ID: string) => {
      if (!payload.PerformerPassword || 
          payload.PerformerPassword.trim() === '' || 
          !payload.PerformerReEnter || 
          payload.PerformerReEnter.trim() === '') {
        delete payload.PerformerPassword;
        delete payload.PerformerReEnter;
      }

      return this.http.put<any>(`${this.endpoints.auth.baseV1}/performer/${ID}`, payload);
    };

    if (avatarFile) {
      const maxSize = 10485760; // 10MB

      if (avatarFile?.size > maxSize) {
        alert('Avatar file size is too large! Max size is 10MB.');
        return null;
      }

      return this.uploadAvatar(avatarFile).pipe(
        switchMap((res: any) => {
          const uploadedFilename = res.filename;
          form.get('PerformerAvatar')?.setValue(uploadedFilename);

          const { ID, ...payload } = form.getRawValue();
          return sendUpdate(payload, ID);
        })
      );
    } else {
      const { ID, ...payload } = form.getRawValue();
      return sendUpdate(payload, ID);
    }
  }

  deletePerformer(performerID: string): Observable<any> {
    return this.http.delete<any>(`${this.endpoints.auth.baseV1}/performer/${performerID}`);
  }

  getPerformerByID(performerID: string): Observable<any> {
    return this.http.get<any>(`${this.endpoints.auth.baseV1}/performer/${performerID}`);
  }

  getPublicPerformerByID(performerID: string): Observable<any> {
    return this.http.get<any>(`${this.endpoints.auth.baseV1}/performer/public/${performerID}`);
  }

  scanPerformers(
    regex: string,
    cursor: string | null,
    direction: 'up' | 'down'
  ): Observable<Performer[]> {
    const params = new HttpParams()
      .set('regex', regex)
      .set('cursor', cursor || '')
      .set('dir', direction);

    return this.http
      .get<Performer[]>(`${this.endpoints.auth.baseV1}/performer/scan`, { params })
      .pipe(
        tap(performers => this.mergePerformers(performers))
      );
  }

  /* ---------- file uploads ---------- */

  private uploadAvatar(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('avatar', file);

    return this.http.post<any>(`${this.endpoints.auth.baseV1}/avatar`, formData);
  }

  private uploadLegal(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('legal', file);

    return this.http.post<any>(`${this.endpoints.auth.baseV1}/legal`, formData);
  }

  /* ---------- validation ---------- */

  isValid(validateThis: FormGroup): Boolean {
    const requiredFields = [
      'PerformerTag', 'PerformerFirstName', 'PerformerLastName',
      'PerformerAddressOne', 'PerformerCity', 'PerformerRegion',
      'PerformerPostalCode', 'PerformerCountry', 'PerformerEMail',
      'PerformerCellphone', 'PerformerDateOfBirth', 'PerformerBio'
    ];

    for (const field of requiredFields) {
      if (!validateThis.get(field)?.valid) {
        alert(`${field} is invalid.`);
        return false;
      }
    }

    return true;
  }

  isValidAuth(validateThis: FormGroup): Boolean {
    if (!validateThis.get('PerformerPassword')?.value) {
      alert('Password required.');
      return false;
    }

    if (!validateThis.get('PerformerReEnter')?.value) {
      alert('Re-enter password required.');
      return false;
    }

    if (!validateThis.get('PerformerPassword')?.valid) {
      alert('Password is invalid.');
      return false;
    }

    if (!validateThis.get('PerformerReEnter')?.valid) {
      alert('Re-entered password is invalid.');
      return false;
    }

    if (validateThis.get('PerformerReEnter')?.getRawValue() !== validateThis.get('PerformerPassword')?.getRawValue()) {
      alert('Passwords must match.');
      return false;
    }

    return true;
  }

  isValidLogin(validateThis: FormGroup): Boolean {
    if (!validateThis.get('PerformerTag')?.value) {
      alert('Performer tag required.');
      return false;
    }

    if (!validateThis.get('PerformerPassword')?.value) {
      alert('Password required.');
      return false;
    }

    if (!validateThis.get('PerformerTag')?.valid) {
      alert('Performer tag is invalid.');
      return false;
    }

    if (!validateThis.get('PerformerPassword')?.valid) {
      alert('Password is invalid.');
      return false;
    }

    return true;
  }
}