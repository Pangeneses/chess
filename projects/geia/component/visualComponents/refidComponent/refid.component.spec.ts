import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RefIDComponent } from './refid.component';

describe('RefIDComponent', () => {
  let component: RefIDComponent;
  let fixture: ComponentFixture<RefIDComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RefIDComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RefIDComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
