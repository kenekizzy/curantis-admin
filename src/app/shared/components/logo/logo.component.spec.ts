import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LogoComponent } from './logo.component';

describe('LogoComponent', () => {
  let fixture: ComponentFixture<LogoComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(LogoComponent);
  });

  it('renders the Curantis Admin wordmark and SVG mark by default', () => {
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('svg')).toBeTruthy();
    expect(el.textContent?.replace(/\s+/g, ' ').trim()).toBe('Curantis Admin');
  });

  it('renders the optional subtitle when provided', () => {
    fixture.componentRef.setInput('subtitle', 'Operations console');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.textContent).toContain('Operations console');
  });

  it('hides the wordmark and exposes accessible label in icon-only mode', () => {
    fixture.componentRef.setInput('showWordmark', false);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const container = el.firstElementChild as HTMLElement;

    expect(el.textContent?.trim()).toBe('');
    expect(container.getAttribute('role')).toBe('img');
    expect(container.getAttribute('aria-label')).toBe('Curantis Admin');
  });

  it('generates unique SVG gradient IDs across multiple instances', () => {
    const secondFixture = TestBed.createComponent(LogoComponent);
    fixture.detectChanges();
    secondFixture.detectChanges();

    const firstId = fixture.nativeElement.querySelector('linearGradient')?.getAttribute('id');
    const secondId = secondFixture.nativeElement.querySelector('linearGradient')?.getAttribute('id');

    expect(firstId).toBeTruthy();
    expect(secondId).toBeTruthy();
    expect(firstId).not.toBe(secondId);
  });
});
