import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import NavMenu from '../components/NavMenu.jsx';

function LocationDisplay() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}</div>;
}

function renderNavMenu(initialEntries = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <NavMenu />
      <LocationDisplay />
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('NavMenu', () => {
  it('should be closed by default', () => {
    renderNavMenu();
    expect(screen.getByRole('button', { name: 'Menu' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('should open the dropdown when clicking the hamburger button', () => {
    renderNavMenu();
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    expect(screen.getByRole('navigation')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /CryptoWatch/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Bourse/ })).toBeInTheDocument();
  });

  it('should close the dropdown when clicking the hamburger button again', () => {
    renderNavMenu();
    const btn = screen.getByRole('button', { name: 'Menu' });
    fireEvent.click(btn);
    expect(screen.getByRole('navigation')).toBeInTheDocument();
    fireEvent.click(btn);
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('should close the dropdown when clicking outside the menu', () => {
    renderNavMenu();
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    expect(screen.getByRole('navigation')).toBeInTheDocument();
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('should not close the dropdown when clicking inside the menu', () => {
    renderNavMenu();
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    const nav = screen.getByRole('navigation');
    fireEvent.mouseDown(nav);
    expect(screen.getByRole('navigation')).toBeInTheDocument();
  });

  it('should mark the current route link as active on /', () => {
    renderNavMenu(['/']);
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    expect(screen.getByRole('link', { name: /CryptoWatch/ })).toHaveClass('active');
    expect(screen.getByRole('link', { name: /Bourse/ })).not.toHaveClass('active');
  });

  it('should mark the bourse link as active on /bourse', () => {
    renderNavMenu(['/bourse']);
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    expect(screen.getByRole('link', { name: /Bourse/ })).toHaveClass('active');
    expect(screen.getByRole('link', { name: /CryptoWatch/ })).not.toHaveClass('active');
  });

  it('should navigate to /bourse and close the menu when clicking the Bourse link', () => {
    renderNavMenu(['/']);
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    fireEvent.click(screen.getByRole('link', { name: /Bourse/ }));
    expect(screen.getByTestId('location')).toHaveTextContent('/bourse');
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('should navigate back to / and close the menu when clicking the CryptoWatch link', () => {
    renderNavMenu(['/bourse']);
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    fireEvent.click(screen.getByRole('link', { name: /CryptoWatch/ }));
    expect(screen.getByTestId('location')).toHaveTextContent('/');
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  const openShare = () => {
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    fireEvent.click(screen.getByRole('button', { name: /Partager/ }));
  };

  it('should show a QR code dialog pointing to the app and close the menu', () => {
    renderNavMenu();
    openShare();
    expect(screen.getByRole('dialog', { name: /Partager/ })).toBeInTheDocument();
    expect(screen.getByTitle('QR code vers CryptoWatch')).toBeInTheDocument();
    expect(screen.getByText(`${window.location.origin}/`)).toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('should close the dialog with the close button and give focus back to the menu', () => {
    renderNavMenu();
    openShare();
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveFocus();
  });

  it('should close the dialog with Escape', () => {
    renderNavMenu();
    openShare();
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('should close on a backdrop click but not on a click inside the dialog', () => {
    renderNavMenu();
    openShare();
    fireEvent.click(screen.getByRole('dialog'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('dialog').parentElement);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('should not let keyboard shortcuts reach the window while the dialog is open', () => {
    const onKeyDown = vi.fn();
    window.addEventListener('keydown', onKeyDown);
    renderNavMenu();
    openShare();
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 't' });
    window.removeEventListener('keydown', onKeyDown);
    expect(onKeyDown).not.toHaveBeenCalled();
  });

  it('should copy the app link', async () => {
    const writeText = vi.fn().mockResolvedValue();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    renderNavMenu();
    openShare();
    fireEvent.click(screen.getByRole('button', { name: 'Copier le lien' }));
    expect(await screen.findByText('Lien copié !')).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/`);
  });

  it('should explain when the link cannot be copied', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'));
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    renderNavMenu();
    openShare();
    fireEvent.click(screen.getByRole('button', { name: 'Copier le lien' }));
    expect(await screen.findByText(/Copie impossible/)).toBeInTheDocument();
  });
});
