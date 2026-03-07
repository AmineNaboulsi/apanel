import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DatabaseResourcesStepComponent } from './database-resources-step.component';

describe('DatabaseResourcesStepComponent', () => {
  let component: DatabaseResourcesStepComponent;
  let fixture: ComponentFixture<DatabaseResourcesStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DatabaseResourcesStepComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DatabaseResourcesStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
