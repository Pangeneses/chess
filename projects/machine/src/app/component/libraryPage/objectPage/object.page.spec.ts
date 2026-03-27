import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ObjectPage } from './object.page';

describe('ObjectPage', () => {
  let Page: ObjectPage;
  let fixture: ComponentFixture<ObjectPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ObjectPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ObjectPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});