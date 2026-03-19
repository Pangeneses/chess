import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Level2AccountComponent } from './level.2.account.component';

describe('Level2AccountComponent', () => {
  let component: Level2AccountComponent;
  let fixture: ComponentFixture<Level2AccountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Level2AccountComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(Level2AccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
