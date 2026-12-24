import React from 'react';
import PropTypes from 'prop-types';
import { replaceNumberNotAllowInput, getNumberDisplayString, DEFAULT_NUMBER_FORMAT, formatStringToNumber } from 'dtable-utils';
import { KeyCodes } from '../constants';
import { isMac } from '../utils/utils';
import toaster from '../toaster';
import { getLocale } from '../lang';

const NUMBER_INPUT_PATTERN = /^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/;

const getNumberSeparators = (data = {}) => {
  const decimal = data.decimal === 'comma' ? ',' : '.';
  const thousandsMap = { comma: ',', dot: '.', space: ' ', no: '' };
  const thousands = thousandsMap[data.thousands] || '';
  return { decimal, thousands: thousands === decimal ? '' : thousands };
};

const getScientificInputStartPattern = (data) => {
  const { decimal } = getNumberSeparators(data);
  const decimalPattern = decimal === '.' ? '\\.' : ',';
  return new RegExp(`^[+-]?(?:\\d+(?:${decimalPattern}\\d*)?|${decimalPattern}\\d+)[eE]`);
};

const expandScientificNotation = (value, data) => {
  const { decimal } = getNumberSeparators(data);
  const decimalPattern = decimal === '.' ? '\\.' : ',';
  const match = value.match(new RegExp(`^([+-]?)(\\d*)(?:${decimalPattern}(\\d*))?[eE]([+-]?\\d+)$`));
  if (!match) return null;

  const [, sign, integer, fraction = '', exponentString] = match;
  const digits = `${integer}${fraction}`;
  const exponent = Number(exponentString);
  if (!digits || !Number.isSafeInteger(exponent) || Math.abs(exponent) > 308) return null;

  const decimalIndex = integer.length + exponent;
  let expandedValue;
  if (decimalIndex <= 0) {
    expandedValue = `0.${'0'.repeat(-decimalIndex)}${digits}`;
  } else if (decimalIndex >= digits.length) {
    expandedValue = `${digits}${'0'.repeat(decimalIndex - digits.length)}`;
  } else {
    expandedValue = `${digits.slice(0, decimalIndex)}.${digits.slice(decimalIndex)}`;
  }

  expandedValue = `${sign}${expandedValue}`;
  return Number.isFinite(Number(expandedValue)) ? expandedValue : null;
};

const getScientificNumberValue = (value, data) => {
  return formatStringToNumber(value, { ...data, decimal: 'dot', thousands: 'no' });
};

const isValidNumberInput = (value, column) => {
  if (!value) return true;

  const { data = {} } = column || {};
  const format = data.format || DEFAULT_NUMBER_FORMAT;
  const currencySymbol = format === 'custom_currency' ? data.currency_symbol : null;
  const normalizedValue = value.replace(/。/g, '.');

  const scientificInputStartPattern = getScientificInputStartPattern(data);
  if (scientificInputStartPattern.test(normalizedValue)) {
    const expandedValue = expandScientificNotation(normalizedValue, data);
    if (expandedValue === null) return false;
    const parsedValue = getScientificNumberValue(expandedValue, data);
    return typeof parsedValue === 'number' && Number.isFinite(parsedValue);
  }

  const { decimal, thousands } = getNumberSeparators(data);
  let valueWithoutSign = normalizedValue;
  if (valueWithoutSign.startsWith('+')) valueWithoutSign = valueWithoutSign.slice(1);

  if (format === 'percent') {
    const percentIndex = valueWithoutSign.indexOf('%');
    if (percentIndex !== -1 && (percentIndex !== valueWithoutSign.length - 1 || percentIndex !== valueWithoutSign.lastIndexOf('%'))) {
      return false;
    }
  }

  const usesUnconfiguredCommaGrouping = !thousands && decimal === '.' && (!data.thousands || data.thousands === 'no');
  const groupingSeparator = thousands || (usesUnconfiguredCommaGrouping ? ',' : '');
  const valueWithoutThousands = groupingSeparator ? valueWithoutSign.split(groupingSeparator).join('') : valueWithoutSign;
  if (replaceNumberNotAllowInput(valueWithoutThousands, format, currencySymbol) !== valueWithoutThousands) {
    return false;
  }

  const allowedSymbols = {
    percent: ['%'],
    yuan: ['¥', '￥'],
    dollar: ['$'],
    euro: ['€'],
    custom_currency: [currencySymbol],
  }[format] || [];
  let numericValue = valueWithoutSign;
  allowedSymbols.filter(Boolean).forEach((symbol) => {
    numericValue = numericValue.split(symbol).join('');
  });

  const signlessNumericValue = numericValue.startsWith('-') ? numericValue.slice(1) : numericValue;
  const groups = signlessNumericValue.split(decimal);
  if (groups.length > 2) return false;
  const [integer, fraction] = groups;
  if (fraction !== undefined && !/^\d*$/.test(fraction)) return false;

  if (groupingSeparator && integer.includes(groupingSeparator)) {
    const groupSeparatorPattern = groupingSeparator === ' ' ? ' ' : groupingSeparator === '.' ? '\\.' : ',';
    const groupPattern = new RegExp(`^\\d{1,3}(?:${groupSeparatorPattern}\\d{3})+$`);
    if (!groupPattern.test(integer)) return false;
  } else if (!/^\d*$/.test(integer)) {
    return false;
  }

  const ungroupedInteger = groupingSeparator ? integer.split(groupingSeparator).join('') : integer;
  const ungroupedValue = fraction === undefined ? ungroupedInteger : `${ungroupedInteger}${decimal}${fraction}`;
  if (!NUMBER_INPUT_PATTERN.test(ungroupedValue)) return false;

  const parsedValue = formatStringToNumber(normalizedValue, data);
  return typeof parsedValue === 'number' && Number.isFinite(parsedValue);
};

class NumberEditor extends React.Component {

  constructor(props) {
    super(props);
    this.state = {
      value: props.value || props.value === 0 ? props.value : '',
    };
    this.hasUserEditedValue = false;
  }

  componentDidUpdate(prevProps) {
    const { value, column } = this.props;
    const displayValue = this.getDisplayValue(value, column);
    const prevDisplayValue = this.getDisplayValue(prevProps.value, prevProps.column);
    if (value === prevProps.value && displayValue === prevDisplayValue) {
      return;
    }

    this.hasUserEditedValue = false;
    if (displayValue !== this.state.value) {
      this.setState({ value: displayValue });
    }
  }

  getDisplayValue = (value, column) => {
    const { data = {} } = column || {};
    return typeof value === 'number' ? getNumberDisplayString(value, data) : value == null ? '' : value;
  };

  onChange = (event) => {
    const { data } = this.props.column; // data maybe 'null'
    const format = (data && data.format) ? data.format : DEFAULT_NUMBER_FORMAT;
    let currency_symbol = null;
    if (data && data.format === 'custom_currency') {
      currency_symbol = data['currency_symbol'];
    }
    const rawValue = event.target.value.trim();

    // Prevent the repetition of periods bug in the Chinese input method of the Windows system
    if (!isMac() && rawValue.indexOf('.。') > -1) return;
    const initValue = rawValue.replace(/。/g, '.');
    const isValid = isValidNumberInput(initValue, this.props.column);
    const value = !isValid
      ? rawValue
      : getScientificInputStartPattern(data).test(initValue)
        ? initValue
        : replaceNumberNotAllowInput(initValue, format, currency_symbol);
    if (value === this.state.value) {
      return;
    }
    this.hasUserEditedValue = true;
    this.setState({ value });
  };

  onKeyDown = (event) => {
    let { selectionStart, selectionEnd, value } = event.currentTarget;
    if (event.keyCode === KeyCodes.Enter || event.keyCode === KeyCodes.Esc) {
      event.preventDefault();
      const isValid = this.onBlur();
      if (isValid && this.props.selectDownCell) this.props.selectDownCell();
    } else if ((event.keyCode === KeyCodes.LeftArrow && selectionStart === 0) ||
      (event.keyCode === KeyCodes.RightArrow && selectionEnd === value.length)
    ) {
      event.stopPropagation();
    }
  };

  getValue = () => {
    const value = this.getInputNode().value.trim();
    const { column } = this.props;
    if (!isValidNumberInput(value, column)) return null;
    const { data = {} } = column || {};
    if (getScientificInputStartPattern(data).test(value)) {
      const expandedValue = expandScientificNotation(value, data);
      return expandedValue === null ? null : getScientificNumberValue(expandedValue, data);
    }
    return formatStringToNumber(value, data);
  };

  getInputNode = () => {
    if (!this.input) return null;
    if (this.input.tagName === 'INPUT') {
      return this.input;
    }
    return this.input.querySelector('input:not([type=hidden])');
  };

  onBlur = () => {
    if (!this.hasUserEditedValue) {
      if (this.props.isInModal && this.props.onBlur) this.props.onBlur();
      return true;
    }

    const inputValue = this.getInputNode().value.trim();
    const value = this.getValue();
    if (inputValue && (typeof value !== 'number' || !Number.isFinite(value))) {
      toaster.danger(getLocale('Invalid_number'));
      this.hasUserEditedValue = false;
      this.setState({ value: this.getDisplayValue(this.props.value, this.props.column) });
      return false;
    }

    this.hasUserEditedValue = false;
    this.props.isInModal ? this.props.onCommit(value) : this.props.onBlur();
    return true;
  };

  setInputRef = (input) => {
    this.input = input;
    return this.input;
  };

  onPaste = (e) => {
    e.stopPropagation();
  };

  onCut = (e) => {
    e.stopPropagation();
  };

  componentDidMount() {
    if (this.props.isInModal) {
      this.input.focus();
    }
    const value = this.getDisplayValue(this.state.value, this.props.column);
    this.setState({ value });
  }

  render() {
    const { isInModal, readOnly } = this.props;
    let style = isInModal ? { textAlign: 'left', width: '320px' } : { textAlign: 'right' };
    return (
      <input
        ref={this.setInputRef}
        type="text"
        className="form-control"
        value={this.state.value}
        onBlur={this.onBlur}
        onPaste={this.onPaste}
        onCut={this.onCut}
        onKeyDown={this.onKeyDown}
        onChange={this.onChange}
        style={style}
        disabled={readOnly}
      />
    );
  }
}

NumberEditor.propTypes = {
  isInModal: PropTypes.bool,
  column: PropTypes.object,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onBlur: PropTypes.func,
  onCommit: PropTypes.func,
  selectDownCell: PropTypes.func,
  readOnly: PropTypes.bool,
};

export default NumberEditor;
