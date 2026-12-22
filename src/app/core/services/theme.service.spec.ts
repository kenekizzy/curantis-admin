import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;
  let doc: Document;

  beforeEach(() => {
    localStorage.removeItem('curantis-admin-theme');
    TestBed.configureTestingModule({});
    doc = TestBed.inject(DOCUMENT);
    service = TestBed.inject(ThemeService);
  });

  afterEach(() => {
    localStorage.removeItem('curantis-admin-theme');
    doc.documentElement.setAttribute('data-theme', 'dark');
  });

  it('defaults to dark mode and applies data-theme on html', () => {
    expect(service.theme()).toBe('dark');
    expect(service.isDark()).toBeTrue();
    expect(doc.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('toggles between dark and light mode and persists to localStorage', () => {
    service.toggle();
    expect(service.theme()).toBe('light');
    expect(service.isDark()).toBeFalse();
    expect(doc.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem('curantis-admin-theme')).toBe('light');

    service.toggle();
    expect(service.theme()).toBe('dark');
    expect(doc.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('curantis-admin-theme')).toBe('dark');
  });
});
