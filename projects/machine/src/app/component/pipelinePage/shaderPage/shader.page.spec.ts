import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShaderPage } from './shader.page';

describe('ShaderPage', () => {
  let Page: ShaderPage;
  let fixture: ComponentFixture<ShaderPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShaderPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ShaderPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
