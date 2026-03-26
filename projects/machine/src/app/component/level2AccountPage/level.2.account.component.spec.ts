import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Level2AccountPageComponent } from './level.2.account.component';

describe('Level2AccountPageComponent', () => {
  let component: Level2AccountPageComponent;
  let fixture: ComponentFixture<Level2AccountPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Level2AccountPageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(Level2AccountPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
