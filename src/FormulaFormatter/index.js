import React from 'react';
import PropTypes from 'prop-types';
import {
  CellType,
  DISPLAY_INTERNAL_ERRORS,
  FORMULA_RESULT_TYPE,
  getFormulaDisplayString,
} from 'dtable-utils';
import BaseFormatterConfig from '../formatterConfig/base-formatter-config';
import TextFormatter from '../TextFormatter';
import {
  isArrayFormatColumn, isSimpleCellFormatter, convertValueToDtableLongTextValue,
} from './utils';
import { isFunction } from '../utils/utils';
import cellValueValidator from './cell-value-validator';

import './index.css';

const propTypes = {
  value: PropTypes.any,
  column: PropTypes.object,
  containerClassName: PropTypes.string,
  collaborators: PropTypes.array,
  departments: PropTypes.array,
  server: PropTypes.string,
  workspaceID: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  dtableUuid: PropTypes.string,
  isSupportOpenFile: PropTypes.bool,
  onOpenFile: PropTypes.func,
  preferCustomOpenFile: PropTypes.bool,
  getImageUrl: PropTypes.func,
  isSupportPreview: PropTypes.bool,
  downloadImage: PropTypes.func,
  readOnly: PropTypes.bool,
};

const flattenNestedValues = (items) => {
  if (!Array.isArray(items)) return [];
  const result = [];
  const visit = (item) => {
    if (Array.isArray(item)) {
      item.forEach(visit);
    } else if (item !== null && item !== undefined && item !== '') {
      result.push(item);
    }
  };
  visit(items);
  return result;
};

class FormulaFormatter extends React.Component {

  getGridCellClassName = (resultType) => {
    switch (resultType) {
      case FORMULA_RESULT_TYPE.NUMBER:
      case FORMULA_RESULT_TYPE.DATE: {
        return 'text-right';
      }
      default: {
        return '';
      }
    }
  };

  renderCellValue = (cellValue, resultType) => {
    const { containerClassName } = this.props;
    const gridCellClassName = this.getGridCellClassName(resultType);
    return (
      <div
        className={`dtable-ui cell-formatter-container formula-formatter ${containerClassName} ${gridCellClassName}`}
        title={cellValue}
        aria-label={cellValue}
      >
        {cellValue}
      </div>
    );
  };

  renderInternalErrorValue = (errorValue, resultType) => {
    return this.renderCellValue(errorValue, resultType);
  };

  renderOtherColumnFormatter = () => {
    const { value, column, collaborators } = this.props;
    const { data: columnData } = column;
    const { array_type, array_data } = columnData;
    if (!array_type || array_type === CellType.LINK) {
      return null;
    }
    const Formatter = BaseFormatterConfig[array_type];
    let formatterProps = this.getFormatterProps(array_type, array_data, collaborators);

    if (isArrayFormatColumn(array_type)) {
      formatterProps.value = (array_type === CellType.FILE || array_type === CellType.IMAGE)
        ? flattenNestedValues(value)
        : value;
      return this.createColumnFormatter(Formatter, formatterProps);
    }

    const _isSimpleCellFormatterColumn = isSimpleCellFormatter(array_type);
    let cellValue = value;
    if (!Array.isArray(value)) {
      cellValue = cellValueValidator(value, array_type) ? [value] : [];
    }
    const contentItemClassName = `formula-formatter-content-item ${_isSimpleCellFormatterColumn ? 'simple-cell-formatter' : ''}`;
    return (
      <div className="dtable-ui formula-formatter multiple">
        {cellValue.map((v, index) => {
          formatterProps.value = v;
          return (
            <div className={contentItemClassName} key={`formula-formatter-content-item-${index}`}>
              {this.createColumnFormatter(Formatter, formatterProps)}
            </div>
          );
        })}
      </div>
    );
  };

  createColumnFormatter(Formatter, formatterProps) {
    if (React.isValidElement(Formatter)) {
      return React.cloneElement(Formatter, { ...formatterProps });
    } else if (isFunction(Formatter)) {
      return <Formatter {...formatterProps} />;
    }
    return <TextFormatter {...formatterProps} />;
  }

  getFormatterProps = (array_type, array_data, collaborators) => {
    const safeArrayData = array_data || {};
    const {
      departments,
      server,
      workspaceID,
      dtableUuid,
      isSupportOpenFile,
      onOpenFile,
      preferCustomOpenFile,
      getImageUrl,
      isSupportPreview,
      downloadImage,
      readOnly = true,
    } = this.props;
    switch (array_type) {
      case CellType.DURATION: {
        const { duration_format } = safeArrayData;
        return { format: duration_format };
      }
      case CellType.NUMBER:
      case CellType.RATE:
      case CellType.GEOLOCATION: {
        return { data: safeArrayData };
      }
      case CellType.CHECKBOX: {
        return {
          ...safeArrayData,
          checkboxStyle: safeArrayData.checkbox_style || {},
        };
      }
      case CellType.FILE: {
        return {
          ...safeArrayData,
          server,
          workspaceID,
          dtableUuid,
          isSupportOpenFile,
          onOpenFile,
          preferCustomOpenFile,
          getImageUrl,
          downloadImage,
        };
      }
      case CellType.IMAGE: {
        return {
          ...safeArrayData,
          server,
          dtableUuid,
          isSupportPreview,
          downloadImage,
          readOnly,
        };
      }
      case CellType.DIGITAL_SIGN: {
        return {
          ...safeArrayData,
          config: { server, workspaceID, dtableUuid },
        };
      }
      case CellType.DEPARTMENT_SINGLE_SELECT: {
        return {
          ...safeArrayData,
          departments: departments || [],
        };
      }
      default: {
        return { ...safeArrayData, collaborators };
      }
    }
  };

  render() {
    const { column, collaborators } = this.props;
    const { data } = column;
    let value = this.props.value;
    if (!data || (!value && value !== 0 && value !== false)) return null;

    const { array_type, result_type: resultType } = data;
    if (DISPLAY_INTERNAL_ERRORS.includes(value)) {
      return this.renderInternalErrorValue(value, resultType);
    }

    if (array_type && array_type === CellType.LONG_TEXT && Array.isArray(value)) {
      value = value.map(item => convertValueToDtableLongTextValue(item));
    }

    if (resultType === FORMULA_RESULT_TYPE.ARRAY) {
      return this.renderOtherColumnFormatter();
    }
    if (typeof value === 'object') {
      return null;
    }

    const formattedValue = getFormulaDisplayString(value, data, { collaborators });
    return this.renderCellValue(formattedValue, resultType);
  }
}

FormulaFormatter.propTypes = propTypes;

export default FormulaFormatter;
