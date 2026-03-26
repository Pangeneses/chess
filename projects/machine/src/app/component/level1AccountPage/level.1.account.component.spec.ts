import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Level1AccountPageComponent } from './level.1.account.component';

describe('Level1AccountPageComponent', () => {
  let component: Level1AccountPageComponent;
  let fixture: ComponentFixture<Level1AccountPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Level1AccountPageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(Level1AccountPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
