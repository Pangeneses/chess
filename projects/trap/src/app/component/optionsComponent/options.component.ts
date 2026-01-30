// options.component.ts
import { Component, OnInit, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';

import { UserService } from '../../services/userService/user.service'

@Component({
  selector: 'app-component-options',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './options.component.html',
  styleUrl: './options.component.scss'
})
export class OptionsComponent implements OnInit {

  @Output() close = new EventEmitter<void>();

  userForm!: FormGroup;
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  showPasswordFields = false;
  showSubscriptionField = false;

  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {   
   }

  ngOnInit(): void {
    const currentUser = this.userService.getCurrentUser();
    if (currentUser) {
      this.userForm = currentUser;
    } else {
      this.userForm = this.userService.formBuilder();
    }
    this.cdr.detectChanges(); 
  }

  togglePasswordChange(): void {
    this.showPasswordFields = !this.showPasswordFields;
    if (!this.showPasswordFields) {
      this.userForm.get('UserPassword')?.reset();
      this.userForm.get('UserReEnter')?.reset();
    }
  }

  toggleSubscription(): void {
    this.showSubscriptionField = !this.showSubscriptionField;
    if (!this.showSubscriptionField) {
      this.userForm.get('UserSubscriptionCode')?.reset();
    }
  }

  onSave(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.isLoading = true;
  
    const updateRequest = this.userService.updateUser(this.userForm); 
  
    if (!updateRequest) {
      this.isLoading = false;
      return;
    }
  
    updateRequest.subscribe({
      next: (response) => {
        if (response.success) {
          const userForm = this.userService.toForm(response.user);
          this.userService.setCurrentUser(userForm);
          this.successMessage = 'Account updated successfully';
          this.showPasswordFields = false;
          this.isLoading = false;
        } else {
          this.errorMessage = response.message || 'Update failed';
          this.isLoading = false;
        }
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Update failed. Please try again.';
        this.isLoading = false;
      }
    });
  }

  onLogout(): void {
    this.userService.clearCurrentUser();    
    this.router.navigate(['/']);
    window.location.reload();
    this.close.emit();
  }

  onClose(): void {
    this.close.emit();
  }

  getTierName(tier: number): string {
    const tiers = ['Free', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'P.I.M.P.'];
    return tiers[tier] || 'Unknown';
  }

  get userName() { return this.userForm.get('UserName'); }
  get userEmail() { return this.userForm.get('UserEmail'); }
  get userPassword() { return this.userForm.get('UserPassword'); }
  get userReEnter() { return this.userForm.get('UserReEnter'); }
  get userTier() { return this.userForm.get('UserSubscriptionTier')?.value || 0; }
  get subscriptionCode() { return this.userForm.get('UserSubscriptionCode'); }
}