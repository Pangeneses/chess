import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Level3AccountComponent } from './level.3.account.component';

describe('Level3AccountComponent', () => {
  let component: Level3AccountComponent;
  let fixture: ComponentFixture<Level3AccountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Level3AccountComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(Level3AccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
