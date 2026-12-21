import React from 'react';
import { render, screen } from '@testing-library/react';
import SelectOptionGroup from '../../src/SelectOptionGroup';

jest.mock('../../src/DTableIcon', () => ({
  __esModule: true,
  default: ({ symbol }) => <span data-testid={`icon-${symbol}`} />,
}));

describe('components/select-option-group', () => {
  const baseOptions = [
    { value: { id: '1' }, label: 'Option 1' },
    { value: { id: '2' }, label: 'Option 2' },
  ];

  it('enforces a minimum menu width of 200px when trigger is narrower in modal portal mode', () => {
    render(
      <SelectOptionGroup
        value={{ value: { id: '1' }, label: 'Option 1' }}
        options={baseOptions}
        isInModal={true}
        position={{ x: 50, y: 100, width: 120, height: 38 }}
        onSelectOption={jest.fn()}
        onClickOutside={jest.fn()}
        closeSelect={jest.fn()}
        getFilterOptions={() => baseOptions}
      />
    );

    const menu = document.querySelector('.seatable-option-group');
    expect(menu).toBeInTheDocument();
    expect(menu.style.minWidth).toBe('200px');
  });

  it('renders selected header bar using selectedLabel only when non-empty', () => {
    const { rerender } = render(
      <SelectOptionGroup
        value={{ value: { id: '1' }, label: 'Plain Label', selectedLabel: <span data-testid="chip">Removable Chip</span> }}
        options={baseOptions}
        position={{ x: 50, y: 100, width: 160, height: 38 }}
        isShowSelected={true}
        onSelectOption={jest.fn()}
        onClickOutside={jest.fn()}
        closeSelect={jest.fn()}
        getFilterOptions={() => baseOptions}
      />
    );

    const menu = document.querySelector('.seatable-option-group');
    expect(menu).toHaveClass('has-selected-header');
    expect(document.querySelector('.editor-list-delete')).toBeInTheDocument();
    expect(screen.getByTestId('chip')).toBeInTheDocument();

    rerender(
      <SelectOptionGroup
        value={{ value: {}, label: null, selectedLabel: null }}
        options={baseOptions}
        position={{ x: 50, y: 100, width: 160, height: 38 }}
        isShowSelected={true}
        onSelectOption={jest.fn()}
        onClickOutside={jest.fn()}
        closeSelect={jest.fn()}
        getFilterOptions={() => baseOptions}
      />
    );

    expect(document.querySelector('.editor-list-delete')).not.toBeInTheDocument();
  });
});
