import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { PasswordStrength, PasswordStrengthResult } from '../models/database.model';

/**
 * Password validation utility functions
 */

/**
 * Calculate password strength
 */
export function calculatePasswordStrength(password: string): PasswordStrengthResult {
  if (!password) {
    return {
      strength: PasswordStrength.WEAK,
      score: 0,
      feedback: []
    };
  }

  let score = 0;
  const feedback: string[] = [];

  // Length checks
  if (password.length >= 8) score += 10;
  else feedback.push('Use at least 8 characters');

  if (password.length >= 12) score += 10;
  if (password.length >= 16) score += 10;

  // Character variety checks
  if (/[a-z]/.test(password)) score += 10;
  else feedback.push('Add lowercase letters');

  if (/[A-Z]/.test(password)) score += 10;
  else feedback.push('Add uppercase letters');

  if (/[0-9]/.test(password)) score += 10;
  else feedback.push('Add numbers');

  if (/[^a-zA-Z0-9]/.test(password)) score += 15;
  else feedback.push('Add special characters (!@#$%^&*)');

  // Pattern checks
  if (/(.)\1{2,}/.test(password)) {
    score -= 10;
    feedback.push('Avoid repeating characters');
  }

  if (/123|abc|qwe|password|admin/i.test(password)) {
    score -= 15;
    feedback.push('Avoid common patterns');
  }

  // Determine strength level
  let strength: PasswordStrength;
  if (score < 30) {
    strength = PasswordStrength.WEAK;
  } else if (score < 50) {
    strength = PasswordStrength.FAIR;
  } else if (score < 70) {
    strength = PasswordStrength.GOOD;
  } else if (score < 85) {
    strength = PasswordStrength.STRONG;
  } else {
    strength = PasswordStrength.VERY_STRONG;
  }

  // Ensure score is between 0-100
  score = Math.max(0, Math.min(100, score));

  return { strength, score, feedback };
}

/**
 * Strong password validator
 */
export function strongPasswordValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null; // Don't validate empty values (use required validator)
    }

    const result = calculatePasswordStrength(control.value);

    // Require at least "GOOD" strength
    if (result.strength === PasswordStrength.WEAK || result.strength === PasswordStrength.FAIR) {
      return { weakPassword: { strength: result.strength, feedback: result.feedback } };
    }

    return null;
  };
}

/**
 * Resource size validator (Kubernetes format: e.g., "10Gi", "256Mi", "1000m")
 */
export function resourceSizeValidator(pattern: RegExp, fieldName: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    if (!pattern.test(control.value)) {
      return { invalidFormat: { message: `Invalid ${fieldName} format. Use format like: 10Gi, 256Mi, 1000m` } };
    }

    return null;
  };
}
