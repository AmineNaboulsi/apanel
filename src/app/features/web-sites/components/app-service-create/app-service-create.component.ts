import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { LucideAngularModule, CheckCircle2, AlertCircle, Loader2, Plus, X } from 'lucide-angular';
import { ProjectsApiService } from '../../../../services/api/projects-api.service';
import { ProjectDto, EnvironmentVariableDto } from '../../../../services/models/api.models';
import { TooltipDirective } from '../../../../directives/tooltip.directive';

export type WizardStep = 1 | 2 | 3;

@Component({
  selector: 'app-app-service-create',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, LucideAngularModule, TooltipDirective],
  templateUrl: './app-service-create.component.html',
  styleUrl: './app-service-create.component.css'
})
export class AppServiceCreateComponent implements OnInit, OnDestroy {
  // Icon references for the template
  readonly CheckCircle2 = CheckCircle2;
  readonly AlertCircle = AlertCircle;
  readonly Loader2 = Loader2;
  readonly Plus = Plus;
  readonly X = X;

  currentStep: WizardStep = 1;
  totalSteps = 3;

  // Form data
  projectData: ProjectDto = {
    name: '',
    description: '',
    deployment_mode: 'DOCKER_IMAGE',
    docker_image: '',
    docker_image_tag: 'latest',
    docker_image_port: 8080,
    resource_cpu: '0.5',
    resource_memory: '512Mi'
  };

  // Registry configuration
  imageSource: 'public' | 'private' = 'private';
  registryUrl: string = 'registry.gitlab.com';

  // Environment variables
  environmentVariables: EnvironmentVariableDto[] = [];

  // Step validation
  step1Valid = false;
  step2Valid = false;
  step3Valid = false;

  isSubmitting = false;
  submissionError: string | null = null;

  private destroy$ = new Subject<void>();

  constructor(
    private projectsApi: ProjectsApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.validateStep1();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  validateStep1(): void {
    const nameValid = !!this.projectData.name && this.projectData.name.trim().length > 0;
    const registryValid = this.validateRegistryFields();
    this.step1Valid = nameValid && registryValid;
  }

  validateStep2(): void {
    if (this.projectData.deployment_mode === 'DOCKER_IMAGE') {
      this.step2Valid = !!this.projectData.docker_image && this.projectData.docker_image.trim().length > 0;
    } else {
      this.step2Valid = true; // GitHub Build validation can be added later
    }
  }

  validateRegistryFields(): boolean {
    if (this.imageSource === 'private') {
      return !!this.registryUrl && this.registryUrl.trim().length > 0 &&
             !!this.projectData.registry_username && this.projectData.registry_username.trim().length > 0 &&
             !!this.projectData.registry_password && this.projectData.registry_password.trim().length > 0;
    }
    return true;
  }

  validateStep3(): void {
    this.step3Valid = !!this.projectData.resource_cpu && !!this.projectData.resource_memory;
  }

  nextStep(): void {
    if (this.currentStep < this.totalSteps) {
      if (this.currentStep === 1) {
        this.validateStep1();
        if (this.step1Valid) {
          this.currentStep = 2;
          this.validateStep2();
        }
      } else if (this.currentStep === 2) {
        this.validateStep2();
        if (this.step2Valid) {
          this.currentStep = 3;
          this.validateStep3();
        }
      }
    }
  }

  previousStep(): void {
    if (this.currentStep > 1) {
      this.currentStep = (this.currentStep - 1) as WizardStep;
    }
  }

  goToStep(step: number): void {
    // Only allow going to completed steps
    const wizardStep = step as WizardStep;
    if (wizardStep === 1 || (wizardStep === 2 && this.step1Valid) || (wizardStep === 3 && this.step1Valid && this.step2Valid)) {
      this.currentStep = wizardStep;
      if (wizardStep === 1) this.validateStep1();
      if (wizardStep === 2) this.validateStep2();
      if (wizardStep === 3) this.validateStep3();
    }
  }

  onSubmit(): void {
    this.validateStep3();
    if (!this.step3Valid) return;

    this.isSubmitting = true;
    this.submissionError = null;

    // Prepare project data with registry info if private
    const projectPayload: ProjectDto = { ...this.projectData };
    if (this.imageSource === 'private') {
      projectPayload.registry_url = this.registryUrl;
      projectPayload.registry_username = this.projectData.registry_username;
      projectPayload.registry_password = this.projectData.registry_password;
      // Prepend registry URL to docker image if not already present
      if (this.registryUrl && this.projectData.docker_image && 
          !this.projectData.docker_image.includes(this.registryUrl)) {
        projectPayload.docker_image = `${this.registryUrl}/${this.projectData.docker_image}`;
      }
    }

    this.projectsApi.createProject(projectPayload)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          // If environment variables are provided, set them up
          if (this.environmentVariables.length > 0 && response.data) {
            const envVars = this.environmentVariables.filter(env => env.key.trim() && env.value.trim());
            if (envVars.length > 0) {
              this.projectsApi.setupEnvironment(response.data, envVars)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: () => {
                    this.isSubmitting = false;
                    this.router.navigate(['/applications']);
                  },
                  error: (error) => {
                    console.error('Error setting up environment variables:', error);
                    // Project was created, so navigate anyway
                    this.isSubmitting = false;
                    this.router.navigate(['/applications']);
                  }
                });
            } else {
              this.isSubmitting = false;
              this.router.navigate(['/applications']);
            }
          } else {
            this.isSubmitting = false;
            this.router.navigate(['/applications']);
          }
        },
        error: (error) => {
          console.error('Error creating project:', error);
          this.submissionError = error.error?.message || 'Failed to create application service';
          this.isSubmitting = false;
        }
      });
  }

  addEnvironmentVariable(): void {
    this.environmentVariables.push({ key: '', value: '' });
  }

  removeEnvironmentVariable(index: number): void {
    this.environmentVariables.splice(index, 1);
  }

  onImageSourceChange(): void {
    if (this.imageSource === 'public') {
      this.projectData.registry_username = undefined;
      this.projectData.registry_password = undefined;
    }
    this.validateStep1();
  }

  getStepTitle(step: number): string {
    const titles: Record<number, string> = {
      1: 'Basic Information',
      2: 'Deployment Configuration',
      3: 'Resources'
    };
    return titles[step] || '';
  }

  isStepComplete(step: number): boolean {
    if (step === 1) return this.step1Valid;
    if (step === 2) return this.step2Valid;
    if (step === 3) return this.step3Valid;
    return false;
  }

  isStepAccessible(step: number): boolean {
    if (step === 1) return true;
    if (step === 2) return this.step1Valid;
    if (step === 3) return this.step1Valid && this.step2Valid;
    return false;
  }

  get validEnvironmentVariablesCount(): number {
    return this.environmentVariables.filter(env => env.key.trim() && env.value.trim()).length;
  }
}
