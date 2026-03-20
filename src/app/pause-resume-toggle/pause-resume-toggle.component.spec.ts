import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PauseResumeToggleComponent } from './pause-resume-toggle.component';

describe('PauseResumeToggleComponent', () => {
  let component: PauseResumeToggleComponent;
  let fixture: ComponentFixture<PauseResumeToggleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PauseResumeToggleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PauseResumeToggleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
