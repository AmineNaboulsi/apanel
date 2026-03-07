import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { LucideAngularModule, CheckCircle2, AlertCircle, Loader2 } from 'lucide-angular';
import { DatabaseService } from '../../services/database.service';
import { DatabaseType, DatabaseProvisionRequest, DatabaseTypeConfig } from '../../models/database.model';
import { DatabaseSelectionStepComponent } from '../database-selection-step/database-selection-step.component';
import { DatabaseCredentialsStepComponent } from '../database-credentials-step/database-credentials-step.component';
import { DatabaseResourcesStepComponent } from '../database-resources-step/database-resources-step.component';
import { DatabaseReviewStepComponent } from '../database-review-step/database-review-step.component';

export type WizardStep = 1 | 2 | 3 | 4;

interface StepState {
  isValid: boolean;
  isComplete: boolean;
}

@Component({
  selector: 'app-database-wizard-container',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,          // ← added
    DatabaseSelectionStepComponent,
    DatabaseCredentialsStepComponent,
    DatabaseResourcesStepComponent,
    DatabaseReviewStepComponent
  ],
  templateUrl: './database-wizard-container.component.html',
  styleUrl: './database-wizard-container.component.css'
})
export class DatabaseWizardContainerComponent implements OnInit, OnDestroy {
  // Icon references for the template
  readonly CheckCircle2 = CheckCircle2;
  readonly AlertCircle = AlertCircle;
  readonly Loader2 = Loader2;

  currentStep: WizardStep = 1;
  totalSteps = 4;

  selectedDatabaseType: DatabaseType | null = null;
  databaseTypeConfig: DatabaseTypeConfig | null = null;
  credentials: { database_name: string; username: string; password: string } | null = null;
  resources: {
    storage_size: string;
    cpu_request: string;
    cpu_limit: string;
    memory_request: string;
    memory_limit: string;
  } | null = null;

  stepStates: Map<WizardStep, StepState> = new Map([
    [1, { isValid: false, isComplete: false }],
    [2, { isValid: false, isComplete: false }],
    [3, { isValid: false, isComplete: false }],
    [4, { isValid: false, isComplete: false }]
  ]);

  isSubmitting = false;
  submissionError: string | null = null;

  private destroy$ = new Subject<void>();

  constructor(
    private databaseService: DatabaseService,
    private router: Router
  ) {}

  ngOnInit(): void {}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  nextStep(): void {
    if (this.canProceedToNextStep() && this.currentStep < this.totalSteps) {
      this.markStepComplete(this.currentStep);
      this.currentStep = (this.currentStep + 1) as WizardStep;
    }
  }

  previousStep(): void {
    if (this.currentStep > 1) {
      this.currentStep = (this.currentStep - 1) as WizardStep;
    }
  }

  goToStep(step: WizardStep | number): void {
    if (this.isStepAccessible(step)) {
      this.currentStep = step as WizardStep;
    }
  }

  canProceedToNextStep(): boolean {
    return this.stepStates.get(this.currentStep)?.isValid || false;
  }

  isStepAccessible(step: WizardStep | number): boolean {
    if (step === 1) return true;
    if (step === 2) return this.stepStates.get(1)?.isComplete || false;
    if (step === 3) return this.stepStates.get(2)?.isComplete || false;
    if (step === 4) return this.stepStates.get(3)?.isComplete || false;
    return false;
  }

  isStepComplete(step: WizardStep | number): boolean {
    return this.stepStates.get(step as WizardStep)?.isComplete || false;
  }

  markStepComplete(step: WizardStep): void {
    const state = this.stepStates.get(step);
    if (state) state.isComplete = true;
  }

  onDatabaseTypeSelected(type: DatabaseType): void {
    this.selectedDatabaseType = type;
    this.databaseTypeConfig = this.getDatabaseTypeConfig(type);
    this.updateStepState(1, true);
  }

  private getDatabaseTypeConfig(type: DatabaseType): DatabaseTypeConfig {
    const configs: DatabaseTypeConfig[] = [
      {
        type: DatabaseType.MYSQL,
        displayName: 'MySQL',
        description: 'The world\'s most popular open-source relational database',
        logo: '🐬',
        imagePath: 'assets/mysqldb_image.png',
        defaultVersion: '8.0',
        availableVersions: ['8.0', '8.1', '8.2', '8.3']
      },
      {
        type: DatabaseType.POSTGRES,
        displayName: 'PostgreSQL',
        description: 'Advanced open-source relational database',
        logo: '🐘',
        imagePath: 'assets/postgresdb_image.png',
        defaultVersion: '15',
        availableVersions: ['14', '15', '16']
      }
    ];
    return configs.find(c => c.type === type) || configs[0];
  }

  onCredentialsFormValid(isValid: boolean): void { this.updateStepState(2, isValid); }
  onCredentialsFormValues(values: { database_name: string; username: string; password: string }): void {
    this.credentials = values;
  }

  onResourcesFormValid(isValid: boolean): void { this.updateStepState(3, isValid); }
  onResourcesFormValues(values: {
    storage_size: string; cpu_request: string; cpu_limit: string;
    memory_request: string; memory_limit: string;
  }): void {
    this.resources = values;
  }

  onSubmit(): void {
    if (!this.canSubmit()) return;
    this.isSubmitting = true;
    this.submissionError = null;

    this.databaseService.createDatabase(this.buildPayload())
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => this.router.navigate(['/databases']),
        error: (error) => {
          this.isSubmitting = false;
          this.submissionError = error.error?.message || 'Failed to provision database';
        }
      });
  }

  private buildPayload(): DatabaseProvisionRequest {
    if (!this.selectedDatabaseType || !this.credentials || !this.resources || !this.databaseTypeConfig) {
      throw new Error('Missing required configuration data');
    }
    return {
      name: `db-${this.credentials.database_name}-${Date.now()}`,
      type: this.selectedDatabaseType,
      version: this.databaseTypeConfig.defaultVersion,
      database_name: this.credentials.database_name,
      username: this.credentials.username,
      password: this.credentials.password,
      storage_size: this.resources.storage_size,
      cpu_request: this.resources.cpu_request,
      cpu_limit: this.resources.cpu_limit,
      memory_request: this.resources.memory_request,
      memory_limit: this.resources.memory_limit
    };
  }

  canSubmit(): boolean {
    return !!(
      this.selectedDatabaseType &&
      this.credentials &&
      this.resources &&
      this.stepStates.get(2)?.isValid &&
      this.stepStates.get(3)?.isValid &&
      !this.isSubmitting
    );
  }

  getPayload(): DatabaseProvisionRequest | null {
    try { return this.buildPayload(); } catch { return null; }
  }

  private updateStepState(step: WizardStep, isValid: boolean): void {
    const state = this.stepStates.get(step);
    if (state) {
      state.isValid = isValid;
      if (isValid) state.isComplete = true;
    }
  }

  getStepTitle(step: WizardStep | number): string {
    const titles: Record<number, string> = {
      1: 'Database Type', 2: 'Credentials', 3: 'Resources', 4: 'Review'
    };
    return titles[step] || '';
  }
}