import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DatabaseProvisionRequest } from '../../models/database.model';

@Component({
  selector: 'app-database-review-step',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './database-review-step.component.html',
  styleUrl: './database-review-step.component.css'
})
export class DatabaseReviewStepComponent {
  @Input() payload: DatabaseProvisionRequest | null = null;
  @Input() isSubmitting = false;

  get formattedPayload(): string {
    if (!this.payload) return '{}';
    
    // Create a copy with masked password for display
    const displayPayload = {
      ...this.payload,
      password: '••••••••••••'
    };
    
    return JSON.stringify(displayPayload, null, 2);
  }

  getFieldValue(field: keyof DatabaseProvisionRequest): string {
    if (!this.payload) return '-';
    const value = this.payload[field];
    if (field === 'password') return '••••••••••••';
    return value?.toString() || '-';
  }
}
