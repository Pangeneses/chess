import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TexturePage } from './texture.page';

describe('TexturePage', () => {
  let Page: TexturePage;
  let fixture: ComponentFixture<TexturePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TexturePage],
    }).compileComponents();

    fixture = TestBed.createComponent(TexturePage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
