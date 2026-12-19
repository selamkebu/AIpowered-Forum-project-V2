// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from './Navbar';

vi.mock('../Notifications/Notifications.jsx', () => ({
  default: () => null,
}));

let storage;

beforeEach(() => {
  storage = new Map();
  vi.stubGlobal('localStorage', {
    getItem: vi.fn(key => storage.get(key) ?? null),
    setItem: vi.fn((key, value) => storage.set(key, value)),
    clear: vi.fn(() => storage.clear()),
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('Navbar search history', () => {
  it('saves submitted searches without browser suggestion arrows', () => {
    const firstRender = render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Navbar title='Dashboard' user={null} onLogout={vi.fn()} />
      </MemoryRouter>,
    );

    const searchInput = screen.getByLabelText(
      'Search questions by keyword',
    );
    fireEvent.change(searchInput, { target: { value: 'react hooks' } });
    fireEvent.submit(searchInput.closest('form'));

    expect(
      JSON.parse(
        localStorage.getItem('evangadi-search-history'),
      ),
    ).toEqual(['react hooks']);

    expect(searchInput).not.toHaveAttribute('list');
    expect(firstRender.container.querySelector('datalist')).not.toBeInTheDocument();
  });
});
