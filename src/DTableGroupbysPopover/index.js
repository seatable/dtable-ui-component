import React, { useMemo, useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import {
  CellType,
  GEOLOCATION_FORMAT,
  GROUP_DATE_GRANULARITY,
  GROUP_GEOLOCATION_GRANULARITY,
  MAX_GROUP_LEVEL,
  SORT_TYPE,
  SUPPORT_GROUP_COLUMN_TYPES,
  getValidGroupbys,
  isDateColumn,
} from 'dtable-utils';
import DTablePopover from '../DTablePopover';
import DTableCustomizeSelect from '../DTableCustomizeSelect';
import DTableColumnIcon from '../DTableColumnIcon';
import DTableIcon from '../DTableIcon';
import { getLocale } from '../lang';

import '../common/view-control-popover.css';
import './index.css';

const DATE_GRANULARITY_ITEMS = [
  { value: GROUP_DATE_GRANULARITY.DAY, labelKey: 'Day' },
  { value: GROUP_DATE_GRANULARITY.WEEK, labelKey: 'Week' },
  { value: GROUP_DATE_GRANULARITY.MONTH, labelKey: 'Month' },
  { value: GROUP_DATE_GRANULARITY.QUARTAR, labelKey: 'Quarter' },
  { value: GROUP_DATE_GRANULARITY.YEAR, labelKey: 'Year' },
];

const getGeoGranularityItems = (column) => {
  const geoFormat = column?.data?.geo_format;
  if (geoFormat === GEOLOCATION_FORMAT.COUNTRY_REGION) {
    return [
      { value: GROUP_GEOLOCATION_GRANULARITY.COUNTRY, labelKey: 'Country' },
    ];
  }
  if (geoFormat === GEOLOCATION_FORMAT.PROVINCE) {
    return [
      { value: GROUP_GEOLOCATION_GRANULARITY.PROVINCE, labelKey: 'Province' },
    ];
  }
  if (geoFormat === GEOLOCATION_FORMAT.PROVINCE_CITY) {
    return [
      { value: GROUP_GEOLOCATION_GRANULARITY.PROVINCE, labelKey: 'Province' },
      { value: GROUP_GEOLOCATION_GRANULARITY.CITY, labelKey: 'Province_city' },
    ];
  }
  return [
    { value: GROUP_GEOLOCATION_GRANULARITY.PROVINCE, labelKey: 'Province' },
    { value: GROUP_GEOLOCATION_GRANULARITY.CITY, labelKey: 'Province_city' },
    { value: GROUP_GEOLOCATION_GRANULARITY.DISTRICT, labelKey: 'Province_city_district' },
  ];
};

const getGroupableColumns = (columns) => {
  if (!Array.isArray(columns)) return [];
  return columns.filter((column) => {
    if (!column || !SUPPORT_GROUP_COLUMN_TYPES.includes(column.type)) return false;
    if (column.type === CellType.GEOLOCATION) {
      const geoFormat = column.data?.geo_format;
      return geoFormat !== GEOLOCATION_FORMAT.LNG_LAT;
    }
    return true;
  });
};

const getDefaultCountType = (column) => {
  if (!column) return '';
  if (isDateColumn(column)) {
    return GROUP_DATE_GRANULARITY.MONTH;
  }
  if (column.type === CellType.GEOLOCATION) {
    return getGeoGranularityItems(column)[0].value;
  }
  return '';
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

const DTableGroupbysPopover = ({
  target,
  columns = [],
  groupbys: rawGroupbys = [],
  maxGroupLevel = MAX_GROUP_LEVEL,
  placement = 'bottom-start',
  readOnly = false,
  className = '',
  collapseAllText = '',
  expandAllText = '',
  onCollapseAll,
  onExpandAll,
  update,
  hidePopover,
}) => {
  const [draggingIndex, setDraggingIndex] = useState(-1);
  const [dragOverIndex, setDragOverIndex] = useState(-1);

  const groupableColumns = useMemo(() => getGroupableColumns(columns), [columns]);
  const columnMap = useMemo(() => {
    const map = {};
    columns.forEach((col) => {
      if (col && col.key) map[col.key] = col;
    });
    return map;
  }, [columns]);

  const groupbys = useMemo(() => getValidGroupbys(rawGroupbys, columns), [rawGroupbys, columns]);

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
    () => groupableColumns.map(createColumnOption),
    [groupableColumns]
  );

  const usedColumnKeys = useMemo(
    () => new Set(groupbys.map((item) => item.column_key)),
    [groupbys]
  );

  const nextAvailableColumn = useMemo(
    () => groupableColumns.find((column) => !usedColumnKeys.has(column.key)) || null,
    [groupableColumns, usedColumnKeys]
  );

  const emitUpdate = useCallback((nextGroupbys) => {
    if (readOnly || typeof update !== 'function') return;
    update(nextGroupbys);
  }, [readOnly, update]);

  const handleAddGroupby = useCallback(() => {
    if (readOnly || groupbys.length >= maxGroupLevel || !nextAvailableColumn) return;
    const countType = getDefaultCountType(nextAvailableColumn);
    const nextItem = {
      column_key: nextAvailableColumn.key,
      sort_type: SORT_TYPE.UP,
      ...(countType ? { count_type: countType } : {}),
    };
    emitUpdate([...groupbys, nextItem]);
  }, [emitUpdate, groupbys, maxGroupLevel, nextAvailableColumn, readOnly]);

  const handleDeleteGroupby = useCallback((index) => {
    emitUpdate(groupbys.filter((_, idx) => idx !== index));
  }, [emitUpdate, groupbys]);

  const handleSelectColumn = useCallback((index, columnKey) => {
    if (!columnKey || groupbys[index]?.column_key === columnKey) return;
    const column = columnMap[columnKey];
    const countType = getDefaultCountType(column);
    const nextGroupbys = groupbys.map((item, idx) => {
      if (idx !== index) return item;
      const updated = {
        ...item,
        column_key: columnKey,
        sort_type: item.sort_type || SORT_TYPE.UP,
      };
      if (countType) {
        updated.count_type = countType;
      } else {
        delete updated.count_type;
      }
      return updated;
    });
    emitUpdate(nextGroupbys);
  }, [columnMap, emitUpdate, groupbys]);

  const handleSelectCountType = useCallback((index, countType) => {
    if (!countType || groupbys[index]?.count_type === countType) return;
    const nextGroupbys = groupbys.map((item, idx) => (
      idx === index ? { ...item, count_type: countType } : item
    ));
    emitUpdate(nextGroupbys);
  }, [emitUpdate, groupbys]);

  const handleSelectSortType = useCallback((index, sortType) => {
    if (!sortType || groupbys[index]?.sort_type === sortType) return;
    const nextGroupbys = groupbys.map((item, idx) => (
      idx === index ? { ...item, sort_type: sortType } : item
    ));
    emitUpdate(nextGroupbys);
  }, [emitUpdate, groupbys]);

  const handleMoveGroupby = useCallback((fromIndex, toIndex) => {
    if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;
    const nextGroupbys = groupbys.slice();
    const [moved] = nextGroupbys.splice(fromIndex, 1);
    nextGroupbys.splice(toIndex, 0, moved);
    emitUpdate(nextGroupbys);
  }, [emitUpdate, groupbys]);

  const onDragStart = (index, e) => {
    if (readOnly || groupbys.length <= 1) return;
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
      handleMoveGroupby(draggingIndex, index);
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

  const canAddGroupby = !readOnly && groupbys.length < maxGroupLevel && Boolean(nextAvailableColumn);
  const showToggleExpandAll = groupbys.length > 0 && typeof onCollapseAll === 'function' && typeof onExpandAll === 'function';
  const showActionsBar = canAddGroupby || showToggleExpandAll;

  return (
    <DTablePopover
      target={target}
      placement={placement}
      popoverClassName="dtable-ui-view-control-popover dtable-ui-groupbys-popover"
      hideDTablePopover={hidePopover}
      hideDTablePopoverWithEsc={hidePopover}
    >
      <div
        className={classnames('dtable-ui-groupbys-container', className)}
        onClick={onPopoverInsideClick}
      >
        <div
          className={classnames('dtable-ui-view-control-list', {
            'is-empty': groupbys.length === 0,
          })}
        >
          {groupbys.length === 0 ? (
            <div className="dtable-ui-view-control-empty">{getLocale('No_groups')}</div>
          ) : (
            groupbys.map((groupby, index) => {
              const column = columnMap[groupby.column_key];
              const selectableOptions = allColumnOptions.filter(
                (opt) => opt.value.key === groupby.column_key || !usedColumnKeys.has(opt.value.key)
              );
              const selectedColumn = selectableOptions.find(
                (opt) => opt.value.key === groupby.column_key
              ) || null;
              const selectedSortType = sortTypeOptions.find(
                (opt) => opt.value.sortType === (groupby.sort_type || SORT_TYPE.UP)
              ) || sortTypeOptions[0];

              let granularityOptions = null;
              if (column && isDateColumn(column)) {
                granularityOptions = DATE_GRANULARITY_ITEMS.map((item) => ({
                  value: { countType: item.value },
                  label: <span className="select-option-name">{getLocale(item.labelKey)}</span>,
                }));
              } else if (column?.type === CellType.GEOLOCATION) {
                granularityOptions = getGeoGranularityItems(column).map((item) => ({
                  value: { countType: item.value },
                  label: <span className="select-option-name">{getLocale(item.labelKey)}</span>,
                }));
              }
              const selectedGranularity = granularityOptions?.find((option) => option.value.countType === groupby.count_type)
                || granularityOptions?.find((option) => option.value.countType === getDefaultCountType(column));
              const canDrag = !readOnly && groupbys.length > 1;

              return (
                <div
                  key={`${groupby.column_key}-${index}`}
                  className={classnames('dtable-ui-groupby-item', {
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
                      className="dtable-ui-groupby-delete"
                      onClick={() => handleDeleteGroupby(index)}
                      title={getLocale('Delete')}
                      aria-label={getLocale('Delete')}
                    >
                      <DTableIcon symbol="close" ariaHidden={true} />
                    </button>
                  )}
                  <div className="dtable-ui-groupby-column">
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
                  {granularityOptions?.length > 1 && (
                    <div className="dtable-ui-groupby-granularity">
                      <DTableCustomizeSelect
                        value={selectedGranularity}
                        options={granularityOptions}
                        onSelectOption={(opt) => handleSelectCountType(index, opt.countType)}
                        isInModal={true}
                        isLocked={readOnly}
                      />
                    </div>
                  )}
                  <div className="dtable-ui-groupby-sort">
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
                      className="dtable-ui-groupby-drag"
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
        {showActionsBar && (
          <div className="dtable-ui-view-control-actions dtable-popover-footer">
            {canAddGroupby && (
              <button type="button" className="dtable-ui-view-control-add" onClick={handleAddGroupby}>
                <DTableIcon symbol="plus-sign" />
                {getLocale('Add_group')}
              </button>
            )}
            {showToggleExpandAll && (
              <div className="dtable-ui-groupbys-tools">
                <button
                  type="button"
                  className="dtable-ui-groupbys-tool-item"
                  onClick={onCollapseAll}
                >
                  {collapseAllText || getLocale('Collapse_all')}
                </button>
                <button
                  type="button"
                  className="dtable-ui-groupbys-tool-item"
                  onClick={onExpandAll}
                >
                  {expandAllText || getLocale('Expand_all')}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </DTablePopover>
  );
};

DTableGroupbysPopover.propTypes = {
  target: PropTypes.string.isRequired,
  columns: PropTypes.array,
  groupbys: PropTypes.array,
  maxGroupLevel: PropTypes.number,
  placement: PropTypes.string,
  readOnly: PropTypes.bool,
  className: PropTypes.string,
  collapseAllText: PropTypes.string,
  expandAllText: PropTypes.string,
  onCollapseAll: PropTypes.func,
  onExpandAll: PropTypes.func,
  update: PropTypes.func.isRequired,
  hidePopover: PropTypes.func.isRequired,
};

export default DTableGroupbysPopover;
