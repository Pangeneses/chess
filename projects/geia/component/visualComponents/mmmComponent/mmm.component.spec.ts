import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MMMComponent } from './mmm.component';

describe('mmmComponent component', () => {
  let component: MMMComponent;
  let fixture: ComponentFixture<MMMComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MMMComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MMMComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
