import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CellType, GEOLOCATION_FORMAT, GROUP_DATE_GRANULARITY, GROUP_GEOLOCATION_GRANULARITY, SORT_TYPE } from 'dtable-utils';
import DTableFiltersPopover from '../../src/DTableFiltersPopover';
import DTableGroupbysPopover from '../../src/DTableGroupbysPopover';
import DTableSortsPopover from '../../src/DTableSortsPopover';
import DTableCustomizeSelect from '../../src/DTableCustomizeSelect';

jest.mock('../../src/ModalPortal', () => {
  const { createPortal } = require('react-dom');
  return ({ children }) => createPortal(children, global.document.body);
});

jest.mock('reactstrap', () => ({
  ...jest.requireActual('reactstrap'),
  Popover: ({ children }) => <div>{children}</div>,
}));

const targetProps = { target: 'view-control', hidePopover: () => {} };

test('finds a sortable column by name in the portaled picker', async () => {
  const update = jest.fn();
  render(
    <DTableSortsPopover
      {...targetProps}
      columns={[
        { key: 'name', name: 'Name', type: CellType.TEXT },
        { key: 'score', name: 'Project score', type: CellType.NUMBER },
      ]}
      sorts={[{ column_key: 'name', sort_type: SORT_TYPE.UP }]}
      update={update}
    />
  );

  fireEvent.click(screen.getByText('Name'));
  const picker = screen.getByPlaceholderText('Search column').closest('.seatable-option-group');
  userEvent.type(within(picker).getByRole('textbox'), 'score');
  await waitFor(() => expect(within(picker).queryByText('Name')).not.toBeInTheDocument());
  fireEvent.click(within(picker).getByRole('menuitem', { name: 'Project score' }));
  expect(update).toHaveBeenCalledWith([{ column_key: 'score', sort_type: SORT_TYPE.UP }]);
  expect(screen.queryByRole('menuitem', { name: 'Project score' })).not.toBeInTheDocument();
});

test.each([
  [
    { key: 'date', name: 'Date', type: CellType.DATE },
    GROUP_DATE_GRANULARITY.MONTH,
    'Month', 'Week', GROUP_DATE_GRANULARITY.WEEK,
  ],
  [
    { key: 'location', name: 'Location', type: CellType.GEOLOCATION, data: { geo_format: GEOLOCATION_FORMAT.PROVINCE_CITY } },
    GROUP_GEOLOCATION_GRANULARITY.PROVINCE,
    'Province', 'Province and city', GROUP_GEOLOCATION_GRANULARITY.CITY,
  ],
])('adds and changes the granularity for $name groups', (column, defaultCountType, defaultLabel, nextLabel, nextCountType) => {
  const update = jest.fn();
  const groupby = { column_key: column.key, sort_type: SORT_TYPE.UP, count_type: defaultCountType };
  const renderControls = (groupbys) => (
    <DTableGroupbysPopover {...targetProps} columns={[column]} groupbys={groupbys} update={update} />
  );
  const { rerender } = render(renderControls([]));

  userEvent.click(screen.getByText('Add group'));
  expect(update).toHaveBeenLastCalledWith([groupby]);

  rerender(renderControls([groupby]));
  fireEvent.click(screen.getByText(defaultLabel));
  fireEvent.click(screen.getByRole('menuitem', { name: nextLabel }));
  expect(update).toHaveBeenLastCalledWith([{ ...groupby, count_type: nextCountType }]);
});

test('Escape closes the column picker before closing the sort popover', () => {
  const hidePopover = jest.fn();
  render(
    <DTableSortsPopover
      {...targetProps}
      columns={[{ key: 'name', name: 'Name', type: CellType.TEXT }]}
      sorts={[{ column_key: 'name', sort_type: SORT_TYPE.UP }]}
      update={jest.fn()}
      hidePopover={hidePopover}
    />
  );

  fireEvent.click(screen.getByText('Name'));
  fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Escape', keyCode: 27 });
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  expect(hidePopover).not.toHaveBeenCalled();

  fireEvent.keyDown(screen.getByText('Name'), { key: 'Escape', keyCode: 27 });
  expect(hidePopover).toHaveBeenCalledTimes(1);
});

test('keeps a multi-select picker open for the next choice', () => {
  const onSelectOption = jest.fn();
  render(
    <DTableCustomizeSelect
      placeholder="Choose tags"
      supportMultipleSelect={true}
      isInModal={true}
      options={[{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }]}
      onSelectOption={onSelectOption}
    />
  );

  fireEvent.click(screen.getByText('Choose tags'));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Alpha' }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Beta' }));
  expect(onSelectOption.mock.calls.map(([value]) => value)).toEqual(['a', 'b']);
});

test('DTableFiltersPopover keeps legacy markup by default and enables view-control style only when opted in', () => {
  const columns = [{ key: 'name', name: 'Name', type: CellType.TEXT }];
  const { container, rerender } = render(
    <DTableFiltersPopover
      {...targetProps}
      columns={columns}
      filters={[]}
      isSupportAdvanced={true}
      update={jest.fn()}
    />
  );

  expect(container.querySelector('.add-buttons')).toBeInTheDocument();
  expect(container.querySelector('.dtable-ui-view-control-actions')).not.toBeInTheDocument();

  rerender(
    <DTableFiltersPopover
      {...targetProps}
      columns={columns}
      filters={[]}
      isSupportAdvanced={true}
      useViewControlStyle={true}
      update={jest.fn()}
    />
  );

  expect(container.querySelector('.dtable-ui-view-control-actions')).toBeInTheDocument();
  expect(container.querySelector('.add-buttons')).not.toBeInTheDocument();
});
