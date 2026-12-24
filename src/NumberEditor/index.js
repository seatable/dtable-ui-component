import React from 'react';
import PropTypes from 'prop-types';
import { replaceNumberNotAllowInput, getNumberDisplayString, DEFAULT_NUMBER_FORMAT, formatStringToNumber } from 'dtable-utils';
import { KeyCodes } from '../constants';
import { isMac } from '../utils/utils';
import toaster from '../toaster';
import { getLocale } from '../lang';

const SCIENTIFIC_INPUT_START_PATTERN = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)[eE]/;
const NUMBER_INPUT_PATTERN = /^-?(?:\d+(?:\.\d*)?|\.\d+)$/;

const expandScientificNotation = (value) => {
  const match = value.match(/^([+-]?)(\d*)(?:\.(\d*))?[eE]([+-]?\d+)$/);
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

const isValidNumberInput = (value, column) => {
  if (!value) return true;

  const { data = {} } = column || {};
  const format = data.format || DEFAULT_NUMBER_FORMAT;
  const currencySymbol = format === 'custom_currency' ? data.currency_symbol : null;
  const normalizedValue = value.replace(/。/g, '.');

  if (SCIENTIFIC_INPUT_START_PATTERN.test(normalizedValue)) {
    const expandedValue = expandScientificNotation(normalizedValue);
    if (expandedValue === null) return false;
    const parsedValue = formatStringToNumber(expandedValue, data);
    return typeof parsedValue === 'number' && Number.isFinite(parsedValue);
  }

  if (replaceNumberNotAllowInput(normalizedValue, format, currencySymbol) !== normalizedValue) {
    return false;
  }

  let parseableValue = normalizedValue;
  if (data.decimal && data.thousands && data.decimal === 'comma') {
    if (data.thousands === 'dot') {
      parseableValue = parseableValue.replace(/,/, '@');
      parseableValue = parseableValue.replace(/\./g, ',');
      parseableValue = parseableValue.replace(/@/, '.');
    } else {
      parseableValue = parseableValue.replace(/\./g, '');
      parseableValue = parseableValue.replace(/,/, '.');
    }
  }

  const numericValue = parseableValue.replace(/[^.-\d]/g, '');
  if (!NUMBER_INPUT_PATTERN.test(numericValue)) return false;

  const parsedValue = formatStringToNumber(normalizedValue, data);
  return typeof parsedValue === 'number' && Number.isFinite(parsedValue);
};

class NumberEditor extends React.Component {

  constructor(props) {
    super(props);
    this.state = {
      value: props.value || props.value === 0 ? props.value : '',
    };
  }

  componentDidUpdate(prevProps) {
    const { value, column } = this.props;
    const displayValue = this.getDisplayValue(value, column);
    const prevDisplayValue = this.getDisplayValue(prevProps.value, prevProps.column);
    if (value === prevProps.value && displayValue === prevDisplayValue) {
      return;
    }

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
      : SCIENTIFIC_INPUT_START_PATTERN.test(initValue)
        ? initValue
        : replaceNumberNotAllowInput(initValue, format, currency_symbol);
    if (value === this.state.value) {
      return;
    }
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
    if (SCIENTIFIC_INPUT_START_PATTERN.test(value)) {
      const expandedValue = expandScientificNotation(value);
      return expandedValue === null ? null : formatStringToNumber(expandedValue, column.data);
    }
    return formatStringToNumber(value, column.data);
  };

  getInputNode = () => {
    if (!this.input) return null;
    if (this.input.tagName === 'INPUT') {
      return this.input;
    }
    return this.input.querySelector('input:not([type=hidden])');
  };

  onBlur = () => {
    const inputValue = this.getInputNode().value.trim();
    const value = this.getValue();
    if (inputValue && (typeof value !== 'number' || !Number.isFinite(value))) {
      toaster.danger(getLocale('Invalid_number'));
      this.setState({ value: this.getDisplayValue(this.props.value, this.props.column) });
      return false;
    }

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
