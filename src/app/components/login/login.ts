import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AccountService } from '../../services/account';
import { ToastService } from '../../services/toast.service';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, CommonModule, RouterModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  // ── Login state ──
  email = '';
  password = '';
  errorMessage = '';
  loading = false;

  // ── Register state ──
  isRegisterMode = false;
  registerForm: FormGroup;
  registerError = '';
  registerFieldErrors: Record<string, string> = {};
  registerLoading = false;
  registerSuccess = '';

  constructor(
    private accountService: AccountService,
    private router: Router,
    private fb: FormBuilder,
    private toast: ToastService
  ) {
    this.registerForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        this.strongPasswordValidator
      ]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  // ── Toggle between login and register ──
  toggleMode() {
    this.isRegisterMode = !this.isRegisterMode;
    this.errorMessage = '';
    this.registerError = '';
    this.registerSuccess = '';
    this.registerFieldErrors = {};
  }

  // ── Login ──
  login() {
    this.errorMessage = '';
    this.loading = true;
    this.accountService.login({ email: this.email, password: this.password }).subscribe({
      next: () => { this.router.navigate(['/admin/dashboard']); },
      error: (err) => {
        this.errorMessage = err.error?.message || err.error || 'Login failed. Check credentials.';
        this.loading = false;
      }
    });
  }

  // ── Register ──
  register() {
    this.registerError = '';
    this.registerSuccess = '';
    this.registerFieldErrors = {};

    // Mark all fields as touched to trigger validation display
    this.registerForm.markAllAsTouched();

    if (this.registerForm.invalid) {
      return;
    }

    this.registerLoading = true;
    const { email, password, confirmPassword } = this.registerForm.value;

    this.accountService.register({ email, password, confirmPassword }).subscribe({
      next: () => {
        this.registerSuccess = 'Account created successfully! Redirecting to sign in…';
        this.toast.success('Account created successfully!');
        this.registerLoading = false;
        setTimeout(() => {
          this.isRegisterMode = false;
          this.registerSuccess = '';
          this.registerForm.reset();
          // Pre-fill the login email
          this.email = email;
        }, 2000);
      },
      error: (err) => {
        this.registerLoading = false;
        const msg = err.error?.message || '';
        const errors = err.error?.errors || [];

        // Map specific API errors to fields
        if (msg.toLowerCase().includes('email already exists') || msg.toLowerCase().includes('already exists')) {
          this.registerFieldErrors['email'] = 'An account with this email already exists.';
        } else if (errors.length > 0) {
          this.registerError = errors.join(' ');
        } else {
          this.registerError = msg || 'Registration failed. Please try again.';
        }
      }
    });
  }

  // ── Validators ──
  private strongPasswordValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value || '';
    const hasUpper = /[A-Z]/.test(value);
    const hasLower = /[a-z]/.test(value);
    const hasNumber = /[0-9]/.test(value);
    if (!hasUpper || !hasLower || !hasNumber) {
      return { strongPassword: true };
    }
    return null;
  }

  private passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
    const password = group.get('password')?.value;
    const confirm = group.get('confirmPassword')?.value;
    if (password && confirm && password !== confirm) {
      return { passwordMismatch: true };
    }
    return null;
  }

  // ── Template helpers ──
  get f() { return this.registerForm.controls; }
  get passwordMismatch(): boolean {
    return this.registerForm.hasError('passwordMismatch') && this.f['confirmPassword'].touched;
  }
}