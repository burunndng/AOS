import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { AutonomicLadder } from '../components/visualizations/AutonomicLadder';

describe('AutonomicLadder', () => {
  it('renders all three state zones', () => {
    render(<AutonomicLadder value="unknown" onChange={vi.fn()} />);
    expect(screen.getByText(/Ventral Vagal/i)).toBeInTheDocument();
    expect(screen.getByText(/Sympathetic/i)).toBeInTheDocument();
    expect(screen.getByText(/Dorsal Vagal/i)).toBeInTheDocument();
  });

  it('calls onChange when a zone is selected', () => {
    const onChange = vi.fn();
    render(<AutonomicLadder value="unknown" onChange={onChange} />);
    const sympatheticBtn = screen.getByRole('radio', { name: /Sympathetic/i });
    fireEvent.click(sympatheticBtn);
    expect(onChange).toHaveBeenCalledWith('sympathetic');
  });

  it('highlights the active zone', () => {
    const { container } = render(<AutonomicLadder value="ventral" onChange={vi.fn()} />);
    const ventral = container.querySelector('[data-state="ventral"]');
    expect(ventral).toHaveClass('ring-2');
  });
});
