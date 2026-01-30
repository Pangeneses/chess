import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

import { environment } from '@kwe/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class UserService {

  readonly endpoints = environment.endpoints;

  private currentUserSubject = new BehaviorSubject<FormGroup | null>(null);

  public currentUser$: Observable<FormGroup | null> = this.currentUserSubject.asObservable();

  private fb = new FormBuilder(); 
  
  constructor(
    private http: HttpClient
  ) {
    const savedUser = localStorage.getItem('currentUser');
  
    if (savedUser) {
      const data = JSON.parse(savedUser);
      const userForm = this.fb.group({
        ID: [data.ID],
        UserName: [data.UserName],
        UserEmail: [data.UserEmail],
        UserCreated: [data.UserCreated],
        UserSubscriptionCode: [data.UserSubscriptionCode],
        UserSubscriptionTier: [data.UserSubscriptionTier || 0]
      });
      this.currentUserSubject.next(userForm);
    }
  }
  
  formBuilder(): FormGroup {
    const fb = new FormBuilder();

    return fb.group({
      ID: [''],
      UserName: ['', {
        validators: [
          Validators.required,
          Validators.pattern('^[a-zA-Z0-9_]+$'),
          Validators.minLength(3),
          Validators.maxLength(50)
        ],
        updateOn: 'blur'
      }],
      UserEmail: ['', {
        validators: [Validators.email],
        updateOn: 'blur'
      }],
      UserCreated: [''],
      UserSubscriptionCode: [''],
      UserSubscriptionTier: [0, {
        validators: [Validators.min(0), Validators.max(6)]
      }],
      UserPassword: ['', {
        validators: [
          this.passwordValidator,
          Validators.minLength(8),
          Validators.maxLength(30)
        ],
        updateOn: 'blur'
      }],
      UserReEnter: ['', {
        validators: [
          this.passwordValidator,
          Validators.minLength(8),
          Validators.maxLength(30)
        ],
        updateOn: 'blur'
      }],
    });
  }

  toForm(user: any): FormGroup {
    const fb = new FormBuilder();

    return fb.group({
      ID: [user.ID],
      UserName: [user.UserName],
      UserEmail: [user.UserEmail],
      UserCreated: [user.UserCreated],
      UserSubscriptionCode: [user.UserSubscriptionCode],
      UserSubscriptionTier: [user.UserSubscriptionTier],
      UserPassword: [''],
      UserReEnter: [''], 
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

  createUser(form: FormGroup): Observable<any> | null {
    if (!form.dirty) {
      console.warn('No changes to save');
      return null;
    }

    if (!this.isValid(form)) return null;

    if (!this.isValidAuth(form)) return null;

    const formData = form.getRawValue();
    delete formData.ID;

    return this.http.post<any>(`${this.endpoints.feeds.baseV1}/user`, formData);
  }

  loginUser(form: FormGroup): Observable<any> | null {
    if (!this.isValidLogin(form)) return null;

    const payload = {
      UserName: form.get('UserName')?.value,
      UserPassword: form.get('UserPassword')?.value
    };

    return this.http.post<any>(`${this.endpoints.feeds.baseV1}/user/login`, payload);
  }

  updateUser(form: FormGroup): Observable<any> | null {
    if (!this.isValid(form)) return null;

    const { ID, ...payload } = form.getRawValue();

    if (!payload.UserPassword ||
      payload.UserPassword.trim() === '' ||
      !payload.UserReEnter ||
      payload.UserReEnter.trim() === '') {
      delete payload.UserPassword;
      delete payload.UserReEnter;
    }

    return this.http.put<any>(`${this.endpoints.feeds.baseV1}/user/${ID}`, payload);
  }

  deleteUser(userID: string): Observable<any> {
    return this.http.delete<any>(`${this.endpoints.feeds.baseV1}/user/${userID}`);
  }

  getUserByID(userID: string): Observable<any> {
    return this.http.get<any>(`${this.endpoints.feeds.baseV1}/user/${userID}`);
  }

  isValid(validateThis: FormGroup): Boolean {
    if (!validateThis.get('UserName')?.valid) {
      alert('UserName is invalid.');
      return false;
    }

    if (validateThis.get('UserEmail')?.value && !validateThis.get('UserEmail')?.valid) {
      alert('Email is invalid.');
      return false;
    }

    return true;
  }

  isValidAuth(validateThis: FormGroup): Boolean {
    if (!validateThis.get('UserPassword')?.value) {
      alert('Password required.');
      return false;
    }

    if (!validateThis.get('UserReEnter')?.value) {
      alert('Re-enter password required.');
      return false;
    }

    if (!validateThis.get('UserPassword')?.valid) {
      alert('Password is invalid.');
      return false;
    }

    if (!validateThis.get('UserReEnter')?.valid) {
      alert('Re-entered password is invalid.');
      return false;
    }

    if (validateThis.get('UserReEnter')?.getRawValue() !== validateThis.get('UserPassword')?.getRawValue()) {
      alert('Passwords must match.');
      return false;
    }

    return true;
  }

  isValidLogin(validateThis: FormGroup): Boolean {
    if (!validateThis.get('UserName')?.value) {
      alert('Username required.');
      return false;
    }

    if (!validateThis.get('UserPassword')?.value) {
      alert('Password required.');
      return false;
    }

    if (!validateThis.get('UserName')?.valid) {
      alert('Username is invalid.');
      return false;
    }

    if (!validateThis.get('UserPassword')?.valid) {
      alert('Password is invalid.');
      return false;
    }

    return true;
  }

  private passwordValidator(control: any): { [key: string]: any } | null {
    const value = control.value;
    if (!value) return null;

    const hasLetter = /[a-zA-Z]/.test(value);
    const hasNumber = /[0-9]/.test(value);
    const hasSpecial = /[^a-zA-Z0-9]/.test(value);

    if (!hasLetter || !hasNumber || !hasSpecial) {
      return { 'passwordStrength': true };
    }

    return null;
  }
}