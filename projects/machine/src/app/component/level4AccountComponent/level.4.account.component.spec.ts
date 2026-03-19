import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Level4AccountComponent } from './level.4.account.component';

describe('Level4AccountComponent', () => {
  let component: Level4AccountComponent;
  let fixture: ComponentFixture<Level4AccountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Level4AccountComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(Level4AccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
