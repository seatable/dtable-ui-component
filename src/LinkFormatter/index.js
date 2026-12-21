import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import {
  CellType,
  getNumberDisplayString,
  getDateDisplayString,
  getDurationDisplayString,
  getGeolocationDisplayString,
  getRateDisplayString,
  getFormulaDisplayString,
  getCollaboratorsName,
  getOption,
} from 'dtable-utils';

import './index.css';

const propTypes = {
  containerClassName: PropTypes.string,
  value: PropTypes.array,
  row: PropTypes.object,
  column: PropTypes.object.isRequired,
  collaborators: PropTypes.array,
  enableOpenLinkedRow: PropTypes.bool,
  currentTableId: PropTypes.string,
  linkMetaData: PropTypes.shape({
    getLinkedTable: PropTypes.func.isRequired,
    getLinkedRows: PropTypes.func.isRequired,
    getLinkedCellValue: PropTypes.func.isRequired,
    expandLinkedTableRow: PropTypes.func.isRequired,
  }),
};

const formatPrecomputedDisplayValue = (rawValue, displayColumn, collaborators) => {
  if (rawValue === null || rawValue === undefined || rawValue === '') return '';
  const { type, data } = displayColumn || {};
  switch (type) {
    case CellType.NUMBER: {
      return getNumberDisplayString(rawValue, data);
    }
    case CellType.DATE: {
      return getDateDisplayString(rawValue, data?.format);
    }
    case CellType.CTIME:
    case CellType.MTIME: {
      return getDateDisplayString(rawValue, 'YYYY-MM-DD HH:mm');
    }
    case CellType.DURATION: {
      return getDurationDisplayString(rawValue, data);
    }
    case CellType.GEOLOCATION: {
      return typeof rawValue === 'object' ? getGeolocationDisplayString(rawValue, data) : String(rawValue);
    }
    case CellType.RATE: {
      return getRateDisplayString(rawValue, data);
    }
    case CellType.CREATOR:
    case CellType.LAST_MODIFIER: {
      return getCollaboratorsName(collaborators || [], [rawValue]) || String(rawValue);
    }
    case CellType.COLLABORATOR: {
      const emails = Array.isArray(rawValue) ? rawValue : [rawValue];
      return getCollaboratorsName(collaborators || [], emails);
    }
    case CellType.FORMULA:
    case CellType.LINK_FORMULA: {
      return getFormulaDisplayString(rawValue, data || {}, { collaborators: collaborators || [] });
    }
    case CellType.CHECKBOX: {
      return rawValue ? 'true' : 'false';
    }
    default: {
      return typeof rawValue === 'object' ? JSON.stringify(rawValue) : String(rawValue);
    }
  }
};

// link value is get from parent's interface or precomputed array
class LinkFormatter extends React.Component {

  static defaultProps = {
    enableOpenLinkedRow: false,
    currentTableId: '',
    value: [],
    column: {},
    row: {},
    collaborators: [],
  };

  constructor(props) {
    super(props);
    this.linkID = '';
    this.tableID = '';
    this.otherTableID = '';

    this.state = {
      value: props.linkMetaData ? this.getLinkedCellValue(props.row, props) : (props.value || []),
    };
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.linkMetaData) {
      const { row: nextRow } = nextProps;
      if (
        !this.props.linkMetaData ||
        nextProps.linkMetaData !== this.props.linkMetaData ||
        nextRow?._id !== this.props.row?._id ||
        nextProps.currentTableId !== this.props.currentTableId ||
        nextProps.column !== this.props.column
      ) {
        this.setState({ value: this.getLinkedCellValue(nextRow, nextProps) });
      }
    } else if (this.props.linkMetaData || nextProps.value !== this.props.value) {
      this.setState({ value: nextProps.value || [] });
    }
  }

  getLinkedCellValue = (row, props = this.props) => {
    if (!row || !props.linkMetaData) return [];
    const { column, currentTableId, linkMetaData } = props;
    const { link_id, table_id, other_table_id } = column.data || {};
    this.linkID = link_id;
    this.tableID = currentTableId === table_id ? table_id : other_table_id;
    this.otherTableID = this.tableID === table_id ? other_table_id : table_id;

    return linkMetaData.getLinkedCellValue(this.linkID, this.tableID, this.otherTableID, row._id);
  };

  expandLinkedTableRow = (row) => {
    let { enableOpenLinkedRow, linkMetaData } = this.props;
    if (enableOpenLinkedRow && linkMetaData) {
      linkMetaData.expandLinkedTableRow(row, this.otherTableID);
    }
  };

  getPrecomputedDisplayColumn = () => {
    const { column } = this.props;
    const data = column?.data || {};
    if (data.display_column) {
      return data.display_column;
    }
    return {
      key: data.display_column_key || '0000',
      type: data.array_type || CellType.TEXT,
      data: data.array_data || null,
    };
  };

  renderPrecomputedValues = () => {
    const { collaborators } = this.props;
    const items = Array.isArray(this.state.value) ? this.state.value : [];
    if (items.length === 0) return null;

    const displayColumn = this.getPrecomputedDisplayColumn();

    return items.map((item, index) => {
      const rawValue = (item && typeof item === 'object' && 'display_value' in item)
        ? item.display_value
        : item;
      const key = (item && typeof item === 'object' && item.row_id) ? `${item.row_id}-${index}` : index;

      if (displayColumn.type === CellType.SINGLE_SELECT) {
        const options = Array.isArray(displayColumn.data?.options) ? displayColumn.data.options : [];
        const option = getOption(options, rawValue);
        const label = option ? option.name : (rawValue != null ? String(rawValue) : '');
        const style = option ? {
          backgroundColor: option.color,
          color: option.textColor || '#212529',
        } : undefined;
        return (
          <div key={key} className="link-item" style={style}>
            <div className="link-name" title={label}>{label}</div>
          </div>
        );
      }

      const displayValue = formatPrecomputedDisplayValue(rawValue, displayColumn, collaborators);
      return (
        <div key={key} className="link-item">
          <div className="link-name" title={displayValue}>{displayValue}</div>
        </div>
      );
    });
  };

  getDisplayValues = () => {
    let { column, linkMetaData } = this.props;
    if (!linkMetaData) {
      return this.renderPrecomputedValues();
    }
    let { value: rowIds } = this.state;
    if (rowIds && Array.isArray(rowIds) && rowIds.length > 0) {
      let linkedTable = linkMetaData.getLinkedTable(this.otherTableID);
      let linkedRows = linkMetaData.getLinkedRows(this.otherTableID, rowIds);
      let result = linkedRows.map((row, index) => {
        let { display_column_key: displayColumnKey } = column.data;
        let displayValue = this.getDisplayValue(linkedTable, row, displayColumnKey);
        return (
          <div key={index} className="link-item" onClick={this.expandLinkedTableRow.bind(this, row)}>
            <div className="link-name" title={displayValue}>{displayValue}</div>
          </div>
        );
      });
      return result;
    }
    return null;
  };

  getDisplayValue = (linkedTable, row, displayColumnKey) => {
    let value = row[displayColumnKey];
    let linkedColumn = linkedTable.columns.find(column => column.key === displayColumnKey);
    let { type, data } = linkedColumn;
    // todo: improve
    switch (type) {
      case CellType.NUMBER: {
        return getNumberDisplayString(value, data);
      }
      case CellType.DATE: {
        let { format } = data;
        return getDateDisplayString(value, format);
      }
      default:
        return value;
    }
  };

  render() {
    const { containerClassName } = this.props;
    const classname = classnames('dtable-ui cell-formatter-container link-formatter', containerClassName);

    let displayValues = this.getDisplayValues();
    return (
      <div className={classname}>{displayValues}</div>
    );
  }
}

LinkFormatter.propTypes = propTypes;

export default LinkFormatter;
