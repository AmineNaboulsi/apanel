import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { resourceSizeValidator } from '../../utils/password-validator.util';

@Component({
  selector: 'app-database-resources-step',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './database-resources-step.component.html',
  styleUrl: './database-resources-step.component.css'
})
export class DatabaseResourcesStepComponent implements OnInit {
  @Input() initialValues: {
    storage_size: string;
    cpu_request: string;
    cpu_limit: string;
    memory_request: string;
    memory_limit: string;
  } | null = null;
  @Output() formValid = new EventEmitter<boolean>();
  @Output() formValues = new EventEmitter<{
    storage_size: string;
    cpu_request: string;
    cpu_limit: string;
    memory_request: string;
    memory_limit: string;
  }>();

  resourcesForm!: FormGroup;
  selectedPreset: string | null = null;

  // Kubernetes resource format patterns
  private readonly storagePattern = /^\d+(\.\d+)?(Gi|Mi|Ti)$/i;
  private readonly cpuPattern = /^\d+(\.\d+)?m$/i;
  private readonly memoryPattern = /^\d+(\.\d+)?(Gi|Mi|Ti)$/i;

  // Preset configurations (user-friendly format)
  presets = [
    {
      name: 'Development',
      storage_gb: 5,
      cpu_min_cores: 0.1,
      cpu_max_cores: 0.5,
      memory_min_mb: 128,
      memory_max_mb: 512
    },
    {
      name: 'Staging',
      storage_gb: 10,
      cpu_min_cores: 0.25,
      cpu_max_cores: 1.0,
      memory_min_mb: 256,
      memory_max_mb: 1024
    },
    {
      name: 'Production',
      storage_gb: 50,
      cpu_min_cores: 0.5,
      cpu_max_cores: 2.0,
      memory_min_mb: 512,
      memory_max_mb: 2048
    }
  ];

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initializeForm();
    this.setupFormListeners();
    
    if (this.initialValues) {
      const userFriendlyValues = this.convertFromKubernetesFormat(this.initialValues);
      this.resourcesForm.patchValue(userFriendlyValues);
    } else {
      // Set default values (Development preset)
      this.applyPreset(this.presets[0]);
      this.selectedPreset = this.presets[0].name;
    }
  }

  private initializeForm(): void {
    this.resourcesForm = this.fb.group({
      storage_gb: [0, [Validators.required, Validators.min(0.1)]],
      cpu_min_cores: [0, [Validators.required, Validators.min(0.1)]],
      cpu_max_cores: [0, [Validators.required, Validators.min(0.1)]],
      memory_min_mb: [0, [Validators.required, Validators.min(64)]],
      memory_max_mb: [0, [Validators.required, Validators.min(64)]]
    }, { validators: this.resourceComparisonValidator });
  }

  private resourceComparisonValidator = (group: FormGroup) => {
    const cpuMin = group.get('cpu_min_cores')?.value;
    const cpuMax = group.get('cpu_max_cores')?.value;
    const memoryMin = group.get('memory_min_mb')?.value;
    const memoryMax = group.get('memory_max_mb')?.value;

    const errors: any = {};

    if (cpuMin && cpuMax && cpuMin > cpuMax) {
      errors.cpuComparison = true;
    }

    if (memoryMin && memoryMax && memoryMin > memoryMax) {
      errors.memoryComparison = true;
    }

    return Object.keys(errors).length > 0 ? errors : null;
  };

  // Convert user-friendly format to Kubernetes format
  private convertToKubernetesFormat(): {
    storage_size: string;
    cpu_request: string;
    cpu_limit: string;
    memory_request: string;
    memory_limit: string;
  } {
    const values = this.resourcesForm.value;
    
    // Convert storage GB to Gi
    const storageGi = values.storage_gb;
    
    // Convert CPU cores to millicores (m)
    const cpuRequestM = Math.round(values.cpu_min_cores * 1000);
    const cpuLimitM = Math.round(values.cpu_max_cores * 1000);
    
    // Convert memory MB to Mi or Gi
    let memoryRequest: string;
    let memoryLimit: string;
    
    if (values.memory_min_mb >= 1024) {
      memoryRequest = `${(values.memory_min_mb / 1024).toFixed(2)}Gi`;
    } else {
      memoryRequest = `${Math.round(values.memory_min_mb)}Mi`;
    }
    
    if (values.memory_max_mb >= 1024) {
      memoryLimit = `${(values.memory_max_mb / 1024).toFixed(2)}Gi`;
    } else {
      memoryLimit = `${Math.round(values.memory_max_mb)}Mi`;
    }
    
    return {
      storage_size: `${storageGi}Gi`,
      cpu_request: `${cpuRequestM}m`,
      cpu_limit: `${cpuLimitM}m`,
      memory_request: memoryRequest,
      memory_limit: memoryLimit
    };
  }

  // Convert Kubernetes format to user-friendly format
  private convertFromKubernetesFormat(values: {
    storage_size: string;
    cpu_request: string;
    cpu_limit: string;
    memory_request: string;
    memory_limit: string;
  }): {
    storage_gb: number;
    cpu_min_cores: number;
    cpu_max_cores: number;
    memory_min_mb: number;
    memory_max_mb: number;
  } {
    // Parse storage
    const storageGi = parseFloat(values.storage_size.replace(/Gi|Mi|Ti/i, ''));
    
    // Parse CPU (millicores to cores)
    const cpuMin = parseFloat(values.cpu_request.replace('m', '')) / 1000;
    const cpuMax = parseFloat(values.cpu_limit.replace('m', '')) / 1000;
    
    // Parse memory
    const memoryRequest = this.parseMemoryToMB(values.memory_request);
    const memoryLimit = this.parseMemoryToMB(values.memory_limit);
    
    return {
      storage_gb: storageGi,
      cpu_min_cores: cpuMin,
      cpu_max_cores: cpuMax,
      memory_min_mb: memoryRequest,
      memory_max_mb: memoryLimit
    };
  }

  private parseMemoryToMB(value: string): number {
    const num = parseFloat(value);
    if (value.toLowerCase().endsWith('gi')) return Math.round(num * 1024);
    if (value.toLowerCase().endsWith('ti')) return Math.round(num * 1024 * 1024);
    return Math.round(num); // Mi
  }

  private setupFormListeners(): void {
    this.resourcesForm.statusChanges.subscribe(() => {
      this.formValid.emit(this.resourcesForm.valid);
    });

    this.resourcesForm.valueChanges.subscribe(() => {
      if (this.resourcesForm.valid) {
        // Convert to Kubernetes format before emitting
        const k8sFormat = this.convertToKubernetesFormat();
        this.formValues.emit(k8sFormat);
      }
    });
  }

  applyPreset(preset: typeof this.presets[0]): void {
    this.selectedPreset = preset.name;
    this.resourcesForm.patchValue({
      storage_gb: preset.storage_gb,
      cpu_min_cores: preset.cpu_min_cores,
      cpu_max_cores: preset.cpu_max_cores,
      memory_min_mb: preset.memory_min_mb,
      memory_max_mb: preset.memory_max_mb
    });
  }

  isPresetSelected(presetName: string): boolean {
    return this.selectedPreset === presetName;
  }

  getFieldError(fieldName: string): string | null {
    const field = this.resourcesForm.get(fieldName);
    if (field && field.invalid && (field.dirty || field.touched)) {
      if (field.errors?.['required']) {
        return `${this.getFieldLabel(fieldName)} is required`;
      }
      if (field.errors?.['invalidFormat']) {
        return field.errors['invalidFormat'].message;
      }
    }

    // Check for comparison errors
    if (fieldName === 'cpu_max_cores' && this.resourcesForm.errors?.['cpuComparison']) {
      return 'CPU max must be greater than or equal to CPU min';
    }
    if (fieldName === 'memory_max_mb' && this.resourcesForm.errors?.['memoryComparison']) {
      return 'Memory max must be greater than or equal to memory min';
    }

    return null;
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      storage_gb: 'Storage size',
      cpu_min_cores: 'CPU min',
      cpu_max_cores: 'CPU max',
      memory_min_mb: 'Memory min',
      memory_max_mb: 'Memory max'
    };
    return labels[fieldName] || fieldName;
  }
}
