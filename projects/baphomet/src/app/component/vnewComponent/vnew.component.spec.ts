import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VNewComponent } from './vnew.component';

describe('VNewComponent', () => {
  let component: VNewComponent;
  let fixture: ComponentFixture<VNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VNewComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(VNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});