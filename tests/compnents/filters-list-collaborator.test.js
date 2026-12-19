import { fireEvent, render, within } from '@testing-library/react';
import { CellType, FILTER_CONJUNCTION_TYPE, FILTER_PREDICATE_TYPE } from 'dtable-utils';
import FiltersList from '../../src/DTableFiltersPopover/widgets/filter-list';

jest.mock('../../src/DTableIcon', () => ({
  __esModule: true,
  default: () => <span />,
}));

describe('filters list collaborator conditions', () => {
  it('resolves, caches and removes historical collaborators in both flat and grouped conditions', () => {
    const historical = { email: 'past@example.com', name: 'Past collaborator', avatar_url: '' };
    const cached = { email: 'cached@example.com', name: 'Cached collaborator', avatar_url: '' };
    const queryUser = jest.fn((email, callback) => callback({ [email]: historical }));
    const updateCollaboratorsCache = jest.fn();
    const updateFilters = jest.fn();
    const filter = {
      column_key: 'people',
      filter_predicate: FILTER_PREDICATE_TYPE.HAS_ANY_OF,
      filter_term: [historical.email, cached.email],
    };
    const filters = [
      { ...filter },
      { filter_conjunction: FILTER_CONJUNCTION_TYPE.AND, filters: [{ ...filter }] },
    ];
    const { container } = render(
      <FiltersList
        columns={[{ key: 'people', name: 'People', type: CellType.COLLABORATOR }]}
        filters={filters}
        filterConjunction={FILTER_CONJUNCTION_TYPE.AND}
        collaborators={[]}
        collaboratorsCache={{ [cached.email]: cached }}
        queryUser={queryUser}
        updateCollaboratorsCache={updateCollaboratorsCache}
        updateFilters={updateFilters}
      />
    );

    const group = container.querySelector('.filter-group');
    const flat = container.querySelector('.dtable-ui-filters-list > .filter-item:not(.filter-group)');
    expect(within(flat).getByTitle(historical.name)).toBeInTheDocument();
    expect(within(group).getByTitle(historical.name)).toBeInTheDocument();
    expect(within(flat).getByTitle(cached.name)).toBeInTheDocument();
    expect(within(group).getByTitle(cached.name)).toBeInTheDocument();
    expect(queryUser).toHaveBeenCalledTimes(2);
    expect(queryUser).toHaveBeenCalledWith(historical.email, expect.any(Function));
    expect(updateCollaboratorsCache).toHaveBeenCalledTimes(2);
    expect(updateCollaboratorsCache).toHaveBeenCalledWith(historical);

    fireEvent.click(within(flat).getByTitle(historical.name).querySelector('.collaborator-remove'));
    expect(updateFilters).toHaveBeenLastCalledWith({
      filter_conjunction: FILTER_CONJUNCTION_TYPE.AND,
      filters: [{ ...filter, filter_term: [cached.email] }, filters[1]],
    });

    fireEvent.click(within(group).getByTitle(historical.name).querySelector('.collaborator-remove'));
    expect(updateFilters).toHaveBeenLastCalledWith({
      filter_conjunction: FILTER_CONJUNCTION_TYPE.AND,
      filters: [filters[0], { filter_conjunction: FILTER_CONJUNCTION_TYPE.AND, filters: [{ ...filter, filter_term: [cached.email] }] }],
    });
  });
});
