import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import AdminModal from '../AdminModal';
import SearchBar from '../SearchBar';
import EmptyState from '../EmptyState';

describe('Shared admin components', () => {
  it('renders AdminModal when open and triggers onClose on close button and Escape key', () => {
    const onClose = vi.fn();
    render(
      <AdminModal open={true} title="Edit Teacher" subtitle="Faculty record" onClose={onClose}>
        <p>Modal Form Body</p>
      </AdminModal>
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByText('Edit Teacher')).toBeInTheDocument();
    expect(screen.getByText('Modal Form Body')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /close modal/i }));
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('updates SearchBar input and renders EmptyState fallback', () => {
    const onChange = vi.fn();
    render(<SearchBar value="" onChange={onChange} placeholder="Search teachers..." />);
    fireEvent.change(screen.getByPlaceholderText('Search teachers...'), {
      target: { value: 'Physics' },
    });
    expect(onChange).toHaveBeenCalled();

    render(<EmptyState title="No faculty found" description="Try adjusting filters." />);
    expect(screen.getByText('No faculty found')).toBeInTheDocument();
  });
});
