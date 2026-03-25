import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UuidComponent } from './uuid.component';

describe('uuidComponent component', () => {
  let component: UuidComponent;
  let fixture: ComponentFixture<UuidComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UuidComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UuidComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
