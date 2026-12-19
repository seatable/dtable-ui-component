import { act, fireEvent, render, within } from '@testing-library/react';
import { CellType, FILTER_CONJUNCTION_TYPE, FILTER_PREDICATE_TYPE } from 'dtable-utils';
import CollaboratorItem from '../../src/CollaboratorItem';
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

  it('keeps a missing user removable without interrupting other callbacks in the batch', () => {
    const missingEmail = 'missing@example.com';
    const found = { email: 'found@example.com', name: 'Found collaborator', avatar_url: '' };
    const callbacks = [];
    const queryUser = jest.fn((email, callback) => callbacks.push(callback));
    const cache = {};
    const updateCollaboratorsCache = jest.fn(user => { cache[user.email] = user; });
    const updateFilters = jest.fn();
    const filter = {
      column_key: 'people',
      filter_predicate: FILTER_PREDICATE_TYPE.HAS_ANY_OF,
      filter_term: [missingEmail, found.email],
    };
    const { container } = render(
      <FiltersList
        columns={[{ key: 'people', name: 'People', type: CellType.COLLABORATOR }]}
        filters={[filter]}
        filterConjunction={FILTER_CONJUNCTION_TYPE.AND}
        collaborators={[]}
        queryUser={queryUser}
        updateCollaboratorsCache={updateCollaboratorsCache}
        updateFilters={updateFilters}
      />
    );

    act(() => callbacks.forEach(callback => callback({ [found.email]: found })));

    expect(queryUser).toHaveBeenCalledTimes(2);
    expect(within(container).getByTitle('Unknown')).toBeInTheDocument();
    expect(within(container).getByTitle(found.name)).toBeInTheDocument();
    expect(updateCollaboratorsCache).toHaveBeenCalledTimes(1);
    expect(cache).toEqual({ [found.email]: found });

    fireEvent.click(within(container).getByTitle('Unknown').querySelector('.collaborator-remove'));
    expect(updateFilters).toHaveBeenCalledWith({
      filter_conjunction: FILTER_CONJUNCTION_TYPE.AND,
      filters: [{ ...filter, filter_term: [found.email] }],
    });
  });

  it.each([undefined, null, {}, { email: 'other@example.com', name: 'Other' }, { email: 'missing@example.com' }])(
    'keeps an invalid lookup result removable without caching it: %s',
    result => {
      const email = 'missing@example.com';
      const updateCollaboratorsCache = jest.fn();
      const onDeleteCollaborator = jest.fn();
      const { getByTitle } = render(
        <CollaboratorItem
          collaborator={email}
          queryUser={(value, callback) => callback(result == null ? result : { [value]: result })}
          updateCollaboratorsCache={updateCollaboratorsCache}
          enableDeleteCollaborator={true}
          onDeleteCollaborator={onDeleteCollaborator}
        />
      );

      fireEvent.click(getByTitle('Unknown').querySelector('.collaborator-remove'));
      expect(onDeleteCollaborator).toHaveBeenCalledWith(expect.objectContaining({ email }));
      expect(updateCollaboratorsCache).not.toHaveBeenCalled();
    }
  );

  it.each(['missing@example.com', 'legacy-id'])(
    'shows a removable placeholder without caching when lookup is unavailable: %s',
    value => {
      const updateCollaboratorsCache = jest.fn();
      const onDeleteCollaborator = jest.fn();
      const { container } = render(
        <CollaboratorItem
          collaborator={value}
          updateCollaboratorsCache={updateCollaboratorsCache}
          enableDeleteCollaborator={true}
          onDeleteCollaborator={onDeleteCollaborator}
        />
      );

      fireEvent.click(container.querySelector('.collaborator-remove'));
      expect(onDeleteCollaborator).toHaveBeenCalledWith(expect.objectContaining({ email: value }));
      expect(updateCollaboratorsCache).not.toHaveBeenCalled();
    }
  );

  it('keeps the original identifier removable while waiting and ignores a response after unmount', () => {
    const user = { email: 'pending@example.com', name: 'Pending user', avatar_url: '' };
    const queryUser = jest.fn();
    const updateCollaboratorsCache = jest.fn();
    const onDeleteCollaborator = jest.fn();
    const { getByTitle, unmount } = render(
      <CollaboratorItem
        collaborator={user.email}
        queryUser={queryUser}
        updateCollaboratorsCache={updateCollaboratorsCache}
        enableDeleteCollaborator={true}
        onDeleteCollaborator={onDeleteCollaborator}
      />
    );

    fireEvent.click(getByTitle('Unknown').querySelector('.collaborator-remove'));
    expect(onDeleteCollaborator).toHaveBeenCalledWith(expect.objectContaining({ email: user.email }));
    unmount();
    act(() => queryUser.mock.calls[0][1]({ [user.email]: user }));
    expect(updateCollaboratorsCache).not.toHaveBeenCalled();
  });
});
