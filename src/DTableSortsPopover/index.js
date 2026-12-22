import React, { useMemo, useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import { SORT_COLUMN_OPTIONS, SORT_TYPE, getValidSorts } from 'dtable-utils';
import DTablePopover from '../DTablePopover';
import DTableCustomizeSelect from '../DTableCustomizeSelect';
import DTableColumnIcon from '../DTableColumnIcon';
import DTableIcon from '../DTableIcon';
import { getLocale } from '../lang';

import '../common/view-control-popover.css';
import './index.css';

const getSortableColumns = (columns) => {
  if (!Array.isArray(columns)) return [];
  return columns.filter((column) => column && SORT_COLUMN_OPTIONS.includes(column.type));
};

const createColumnOption = (column) => ({
  name: column.name,
  value: { key: column.key },
  label: (
    <>
      <span className="header-icon"><DTableColumnIcon column={column} ariaHidden={true} /></span>
      <span className="select-option-name" title={column.name}>{column.name}</span>
    </>
  ),
});

const DTableSortsPopover = ({
  target,
  columns = [],
  sorts: rawSorts = [],
  placement = 'bottom-start',
  readOnly = false,
  className = '',
  update,
  hidePopover,
}) => {
  const [draggingIndex, setDraggingIndex] = useState(-1);
  const [dragOverIndex, setDragOverIndex] = useState(-1);

  const sortableColumns = useMemo(() => getSortableColumns(columns), [columns]);
  const sorts = useMemo(() => getValidSorts(rawSorts, columns), [rawSorts, columns]);

  const sortTypeOptions = useMemo(() => ([
    {
      value: { sortType: SORT_TYPE.UP },
      label: <span className="select-option-name">{getLocale('Ascending')}</span>,
    },
    {
      value: { sortType: SORT_TYPE.DOWN },
      label: <span className="select-option-name">{getLocale('Descending')}</span>,
    },
  ]), []);

  const allColumnOptions = useMemo(
    () => sortableColumns.map(createColumnOption),
    [sortableColumns]
  );

  const usedColumnKeys = useMemo(
    () => new Set(sorts.map((sort) => sort.column_key)),
    [sorts]
  );

  const nextAvailableColumn = useMemo(
    () => sortableColumns.find((column) => !usedColumnKeys.has(column.key)) || null,
    [sortableColumns, usedColumnKeys]
  );

  const emitUpdate = useCallback((nextSorts) => {
    if (readOnly || typeof update !== 'function') return;
    update(nextSorts);
  }, [readOnly, update]);

  const handleAddSort = useCallback(() => {
    if (readOnly || !nextAvailableColumn) return;
    emitUpdate([
      ...sorts,
      { column_key: nextAvailableColumn.key, sort_type: SORT_TYPE.UP },
    ]);
  }, [emitUpdate, nextAvailableColumn, readOnly, sorts]);

  const handleDeleteSort = useCallback((index) => {
    const nextSorts = sorts.filter((_, idx) => idx !== index);
    emitUpdate(nextSorts);
  }, [emitUpdate, sorts]);

  const handleSelectColumn = useCallback((index, columnKey) => {
    if (!columnKey || sorts[index]?.column_key === columnKey) return;
    const nextSorts = sorts.map((item, idx) => (
      idx === index ? { ...item, column_key: columnKey } : item
    ));
    emitUpdate(nextSorts);
  }, [emitUpdate, sorts]);

  const handleSelectSortType = useCallback((index, sortType) => {
    if (!sortType || sorts[index]?.sort_type === sortType) return;
    const nextSorts = sorts.map((item, idx) => (
      idx === index ? { ...item, sort_type: sortType } : item
    ));
    emitUpdate(nextSorts);
  }, [emitUpdate, sorts]);

  const handleMoveSort = useCallback((fromIndex, toIndex) => {
    if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;
    const nextSorts = sorts.slice();
    const [moved] = nextSorts.splice(fromIndex, 1);
    nextSorts.splice(toIndex, 0, moved);
    emitUpdate(nextSorts);
  }, [emitUpdate, sorts]);

  const onDragStart = (index, e) => {
    if (readOnly || sorts.length <= 1) return;
    setDraggingIndex(index);
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(index));
    }
  };

  const onDragOver = (index, e) => {
    if (draggingIndex === -1) return;
    e.preventDefault();
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const onDrop = (index, e) => {
    e.preventDefault();
    if (draggingIndex !== -1 && draggingIndex !== index) {
      handleMoveSort(draggingIndex, index);
    }
    setDraggingIndex(-1);
    setDragOverIndex(-1);
  };

  const onDragEnd = () => {
    setDraggingIndex(-1);
    setDragOverIndex(-1);
  };

  const onPopoverInsideClick = (e) => {
    e.stopPropagation();
  };

  const canAddSort = !readOnly && Boolean(nextAvailableColumn);

  return (
    <DTablePopover
      target={target}
      placement={placement}
      popoverClassName="dtable-ui-view-control-popover dtable-ui-sorts-popover"
      hideDTablePopover={hidePopover}
      hideDTablePopoverWithEsc={hidePopover}
    >
      <div
        className={classnames('dtable-ui-sorts-container', className)}
        onClick={onPopoverInsideClick}
      >
        <div
          className={classnames('dtable-ui-view-control-list', {
            'is-empty': sorts.length === 0,
          })}
        >
          {sorts.length === 0 ? (
            <div className="dtable-ui-view-control-empty">{getLocale('No_sorts')}</div>
          ) : (
            sorts.map((sort, index) => {
              const selectableOptions = allColumnOptions.filter(
                (opt) => opt.value.key === sort.column_key || !usedColumnKeys.has(opt.value.key)
              );
              const selectedColumn = selectableOptions.find(
                (opt) => opt.value.key === sort.column_key
              ) || null;
              const selectedSortType = sortTypeOptions.find(
                (opt) => opt.value.sortType === sort.sort_type
              ) || sortTypeOptions[0];
              const canDrag = !readOnly && sorts.length > 1;
              return (
                <div
                  key={`${sort.column_key}-${index}`}
                  className={classnames('dtable-ui-sort-item', {
                    'is-dragging': draggingIndex === index,
                    'is-drag-over': dragOverIndex === index && draggingIndex !== index,
                    'is-drag-over-top': dragOverIndex === index && draggingIndex > index,
                  })}
                  onDragOver={(e) => onDragOver(index, e)}
                  onDrop={(e) => onDrop(index, e)}
                >
                  {!readOnly && (
                    <button
                      type="button"
                      className="dtable-ui-sort-delete"
                      onClick={() => handleDeleteSort(index)}
                      title={getLocale('Delete')}
                      aria-label={getLocale('Delete')}
                    >
                      <DTableIcon symbol="close" ariaHidden={true} />
                    </button>
                  )}
                  <div className="dtable-ui-sort-column">
                    <DTableCustomizeSelect
                      value={selectedColumn}
                      options={selectableOptions}
                      onSelectOption={(opt) => handleSelectColumn(index, opt.key)}
                      placeholder={getLocale('Select_a_column')}
                      searchable={true}
                      searchPlaceholder={getLocale('Search_column')}
                      noOptionsPlaceholder={getLocale('No_results')}
                      isInModal={true}
                      isLocked={readOnly}
                    />
                  </div>
                  <div className="dtable-ui-sort-type">
                    <DTableCustomizeSelect
                      value={selectedSortType}
                      options={sortTypeOptions}
                      onSelectOption={(opt) => handleSelectSortType(index, opt.sortType)}
                      isInModal={true}
                      isLocked={readOnly}
                    />
                  </div>
                  {canDrag && (
                    <span
                      className="dtable-ui-sort-drag"
                      draggable={true}
                      onDragStart={(e) => onDragStart(index, e)}
                      onDragEnd={onDragEnd}
                      aria-hidden="true"
                    >
                      <DTableIcon symbol="drag" ariaHidden={true} />
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
        {canAddSort && (
          <div className="dtable-ui-view-control-actions dtable-popover-footer">
            <button type="button" className="dtable-ui-view-control-add" onClick={handleAddSort}>
              <DTableIcon symbol="plus-sign" />
              {getLocale('Add_sort')}
            </button>
          </div>
        )}
      </div>
    </DTablePopover>
  );
};

DTableSortsPopover.propTypes = {
  target: PropTypes.string.isRequired,
  columns: PropTypes.array,
  sorts: PropTypes.array,
  placement: PropTypes.string,
  readOnly: PropTypes.bool,
  className: PropTypes.string,
  update: PropTypes.func.isRequired,
  hidePopover: PropTypes.func.isRequired,
};

export default DTableSortsPopover;
