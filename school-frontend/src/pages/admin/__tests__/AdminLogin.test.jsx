import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import AdminLogin from '../AdminLogin';

const mockLogin = vi.fn();

vi.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({
    isAuthenticated: false,
    isAdmin: false,
    loading: false,
    login: mockLogin,
  }),
}));

vi.mock('../../../context/SiteSettingsContext', () => ({
  useSiteSettings: () => ({
    settings: {
      schoolName: 'KBS Public School',
      affiliationText: 'Affiliated to CBSE',
      logo: { url: '' },
    },
  }),
}));

describe('AdminLogin book interface', () => {
  beforeEach(() => {
    mockLogin.mockReset();
  });

  it('renders school name, formal Welcome Back copy, and Sign In to Console form', () => {
    render(
      <MemoryRouter>
        <AdminLogin />
      </MemoryRouter>
    );

    expect(screen.getByText('KBS Public School')).toBeInTheDocument();
    expect(screen.getByText(/Welcome Back/i)).toBeInTheDocument();
    expect(screen.getByText('Sign In to Console')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('admin@kbsschool.edu')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter your password')).toHaveAttribute('type', 'password');
  });

  it('toggles password visibility and submits credentials cleanly', () => {
    mockLogin.mockResolvedValue({ success: true });

    render(
      <MemoryRouter>
        <AdminLogin />
      </MemoryRouter>
    );

    const passwordInput = screen.getByPlaceholderText('Enter your password');
    fireEvent.click(screen.getByRole('button', { name: /show password/i }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    fireEvent.change(screen.getByLabelText(/Administrator Email/i), {
      target: { value: 'admin@kbs.edu' },
    });
    fireEvent.change(passwordInput, { target: { value: 'Secret123!' } });
    fireEvent.click(screen.getByRole('button', { name: /Sign In to Dashboard/i }));

    expect(mockLogin).toHaveBeenCalledWith('admin@kbs.edu', 'Secret123!');
  });
});
