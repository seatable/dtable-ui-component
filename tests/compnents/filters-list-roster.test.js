import { fireEvent, render, within } from '@testing-library/react';
import { CellType, FILTER_CONJUNCTION_TYPE, FILTER_PREDICATE_TYPE } from 'dtable-utils';
import FiltersList from '../../src/DTableFiltersPopover/widgets/filter-list';

jest.mock('../../src/DTableIcon', () => ({
  __esModule: true,
  default: () => <span />,
}));

describe('filters list roster changes', () => {
  it('updates an open collaborator selector and selected label when only the roster changes', () => {
    const oldCollaborator = { email: 'selected@example.com', name: 'Old name', avatar_url: '' };
    const renamedCollaborator = { ...oldCollaborator, name: 'New name' };
    const newCollaborator = { email: 'new@example.com', name: 'New candidate', avatar_url: '' };
    const props = {
      columns: [{ key: 'people', name: 'People', type: CellType.COLLABORATOR }],
      filters: [{ column_key: 'people', filter_predicate: FILTER_PREDICATE_TYPE.HAS_ANY_OF, filter_term: [oldCollaborator.email] }],
      filterConjunction: FILTER_CONJUNCTION_TYPE.AND,
      updateFilters: jest.fn(),
    };
    const { container, rerender } = render(<FiltersList {...props} collaborators={[oldCollaborator]} />);
    const selector = container.querySelector('.collaborator-selector');
    fireEvent.click(selector);
    const options = selector.querySelector('.seatable-option-group-content');
    expect(within(options).getByText('Old name')).toBeInTheDocument();
    expect(within(selector.querySelector('.selected-option')).getByText('Old name')).toBeInTheDocument();

    rerender(<FiltersList {...props} collaborators={[renamedCollaborator, newCollaborator]} />);

    expect(within(options).queryByText('Old name')).not.toBeInTheDocument();
    expect(within(options).getByText('New name')).toBeInTheDocument();
    expect(within(options).getByText('New candidate')).toBeInTheDocument();
    expect(within(selector.querySelector('.selected-option')).getByText('New name')).toBeInTheDocument();
  });

  it('updates the selected department label when only the department list changes', () => {
    const props = {
      columns: [{ key: 'department', name: 'Department', type: CellType.DEPARTMENT_SINGLE_SELECT }],
      filters: [{ column_key: 'department', filter_predicate: FILTER_PREDICATE_TYPE.IS, filter_term: 1 }],
      filterConjunction: FILTER_CONJUNCTION_TYPE.AND,
      collaborators: [],
      updateFilters: jest.fn(),
    };
    const { container, rerender } = render(<FiltersList {...props} departments={[{ id: 1, name: 'Old department' }]} />);
    expect(within(container).getByText('Old department')).toBeInTheDocument();

    rerender(<FiltersList {...props} departments={[{ id: 1, name: 'New department' }]} />);

    expect(within(container).queryByText('Old department')).not.toBeInTheDocument();
    expect(within(container).getByText('New department')).toBeInTheDocument();
  });
});
