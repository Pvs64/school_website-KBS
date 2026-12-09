import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import PageHero from '../PageHero';
import LoadingSpinner from '../LoadingSpinner';
import ErrorState from '../ErrorState';
import ErrorBoundary from '../ErrorBoundary';

describe('Shared common UI components', () => {
  it('renders PageHero eyebrow, title, highlight, description, and children', () => {
    render(
      <PageHero
        eyebrow="School Academics"
        title="Learn With"
        highlight="Purpose"
        description="Structured learning pathways."
      >
        <div data-testid="hero-child">Extra Content</div>
      </PageHero>
    );

    expect(screen.getByText('School Academics')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Learn With Purpose');
    expect(screen.getByText('Structured learning pathways.')).toBeInTheDocument();
    expect(screen.getByTestId('hero-child')).toBeInTheDocument();
  });

  it('renders LoadingSpinner with status role and custom label', () => {
    render(<LoadingSpinner label="Loading teachers..." />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading teachers...');
  });

  it('renders ErrorState alert and invokes retry callback when clicked', () => {
    const onRetry = vi.fn();
    render(<ErrorState title="Load Failed" message="Network timeout" onRetry={onRetry} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Load Failed');
    fireEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('catches child render crashes inside ErrorBoundary gracefully', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const Broken = () => {
      throw new Error('Boom component crash');
    };

    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>
    );

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByText('Boom component crash')).toBeInTheDocument();
    spy.mockRestore();
  });
});
