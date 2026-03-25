import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MmmComponent } from './mmm.component';

describe('mmmComponent component', () => {
  let component: MmmComponent;
  let fixture: ComponentFixture<MmmComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MmmComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MmmComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
