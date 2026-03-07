import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { calculatePasswordStrength, strongPasswordValidator } from '../../utils/password-validator.util';
import { PasswordStrengthResult } from '../../models/database.model';

@Component({
  selector: 'app-database-credentials-step',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './database-credentials-step.component.html',
  styleUrl: './database-credentials-step.component.css'
})
export class DatabaseCredentialsStepComponent implements OnInit, OnDestroy {
  @Input() initialValues: { database_name: string; username: string; password: string } | null = null;
  @Output() formValid = new EventEmitter<boolean>();
  @Output() formValues = new EventEmitter<{ database_name: string; username: string; password: string }>();

  credentialsForm!: FormGroup;
  passwordStrength: PasswordStrengthResult | null = null;
  showPassword = false;
  private destroy$ = new Subject<void>();

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initializeForm();
    this.setupFormListeners();
    
    if (this.initialValues) {
      this.credentialsForm.patchValue(this.initialValues);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm(): void {
    this.credentialsForm = this.fb.group({
      database_name: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(63),
        Validators.pattern(/^[a-z][a-z0-9_-]*$/)
      ]],
      username: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(32),
        Validators.pattern(/^[a-zA-Z][a-zA-Z0-9_]*$/)
      ]],
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        strongPasswordValidator()
      ]]
    });
  }

  private setupFormListeners(): void {
    // Emit form validity changes
    this.credentialsForm.statusChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.formValid.emit(this.credentialsForm.valid);
      });

    // Emit form values changes
    this.credentialsForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        if (this.credentialsForm.valid) {
          this.formValues.emit(this.credentialsForm.value);
        }
      });

    // Password strength calculation with debounce
    this.credentialsForm.get('password')?.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(password => {
        if (password) {
          this.passwordStrength = calculatePasswordStrength(password);
        } else {
          this.passwordStrength = null;
        }
      });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  getFieldError(fieldName: string): string | null {
    const field = this.credentialsForm.get(fieldName);
    if (field && field.invalid && (field.dirty || field.touched)) {
      if (field.errors?.['required']) {
        return `${this.getFieldLabel(fieldName)} is required`;
      }
      if (field.errors?.['minlength']) {
        return `${this.getFieldLabel(fieldName)} must be at least ${field.errors['minlength'].requiredLength} characters`;
      }
      if (field.errors?.['maxlength']) {
        return `${this.getFieldLabel(fieldName)} must not exceed ${field.errors['maxlength'].requiredLength} characters`;
      }
      if (field.errors?.['pattern']) {
        return this.getPatternError(fieldName);
      }
      if (field.errors?.['weakPassword']) {
        return 'Password is too weak. Please strengthen it.';
      }
    }
    return null;
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      database_name: 'Database name',
      username: 'Username',
      password: 'Password'
    };
    return labels[fieldName] || fieldName;
  }

  private getPatternError(fieldName: string): string {
    if (fieldName === 'database_name') {
      return 'Database name must start with a lowercase letter and contain only lowercase letters, numbers, hyphens, and underscores';
    }
    if (fieldName === 'username') {
      return 'Username must start with a letter and contain only letters, numbers, and underscores';
    }
    return 'Invalid format';
  }

  getPasswordStrengthClass(): string {
    if (!this.passwordStrength) return '';
    
    const classes: { [key: string]: string } = {
      weak: 'bg-red-500',
      fair: 'bg-orange-500',
      good: 'bg-yellow-500',
      strong: 'bg-green-500',
      very_strong: 'bg-green-600'
    };
    
    return classes[this.passwordStrength.strength] || '';
  }

  getPasswordStrengthText(): string {
    if (!this.passwordStrength) return '';
    
    const texts: { [key: string]: string } = {
      weak: 'Weak',
      fair: 'Fair',
      good: 'Good',
      strong: 'Strong',
      very_strong: 'Very Strong'
    };
    
    return texts[this.passwordStrength.strength] || '';
  }
}
