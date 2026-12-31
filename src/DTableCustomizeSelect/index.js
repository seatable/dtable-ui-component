import React, { Component } from 'react';
import SelectOptionGroup from '../SelectOptionGroup';
import DTableIcon from '../DTableIcon';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import ModalPortal from '../ModalPortal';
import { getEventClassName, isFunction } from '../utils/utils';
import { handleTriggerKeyDown } from '../utils/keyboard-utils';

import './index.css';

class DTableCustomizeSelect extends Component {

  constructor(props) {
    super(props);
    this.state = {
      isShowSelectOptions: false
    };
  }

  onSelectToggle = (event) => {
    event.preventDefault();
    /*
      if select is showing, click events do not need to be monitored by other click events,
      so it can be closed when other select is clicked.
    */
    if (this.state.isShowSelectOptions) event.stopPropagation();
    const target = event.target;
    if (target && target.closest && (
      target.closest('.editor-list-delete') ||
      target.closest('.seatable-select-search') ||
      (target.closest('.seatable-option-group') && !target.closest('.seatable-select-option'))
    )) {
      return;
    }
    const eventClassName = getEventClassName(event);
    if (this.props.isLocked || eventClassName.indexOf('option-search-control') > -1 || eventClassName === 'seatable-select-search') return;
    // Prevent closing by pressing the spacebar in the search input
    if (event.target.value === '') return;
    this.setState({
      isShowSelectOptions: !this.state.isShowSelectOptions
    });
  };

  onClick = (event) => {
    const target = event.target;
    if (this.props.isShowSelected && (
      getEventClassName(event).includes('icon-fork-number') ||
      (target && target.closest && target.closest('.editor-list-delete')) ||
      (target && target.closest && target.closest('.remove-container'))
    )) {
      return;
    }
    if (!this.selector.contains(target)) {
      this.closeSelect();
    }
  };

  closeSelect = () => {
    this.setState({ isShowSelectOptions: false });
  };

  handleDocumentMouseDown = (event) => {
    if (!this.state.isShowSelectOptions) return;
    const target = event.target;
    if (this.selector && this.selector.contains(target)) return;
    if (target && target.closest && target.closest('.seatable-option-group')) return;
    this.closeSelect();
  };

  componentDidMount() {
    document.addEventListener('mousedown', this.handleDocumentMouseDown, true);
  }

  componentWillUnmount() {
    document.removeEventListener('mousedown', this.handleDocumentMouseDown, true);
  }

  getFilterOptions = (searchValue) => {
    const { options, searchable, searchRule } = this.props;
    if (!searchable) return options || [];
    const validSearchVal = searchValue.trim().toLowerCase();
    if (!validSearchVal) return options || [];
    return options.filter(option => {
      const { value, name, raw } = option;
      if (searchRule && isFunction(searchRule)) return searchRule(raw, validSearchVal);
      if (typeof name === 'string') {
        return name.toLowerCase().indexOf(validSearchVal) > -1;
      }
      if (typeof value === 'object') {
        if (value.column) {
          return value.column.name.toLowerCase().indexOf(validSearchVal) > -1;
        }
        if (value.name) {
          return value.name.toLowerCase().indexOf(validSearchVal) > -1;
        }
        return value.columnOption && value.columnOption.name.toLowerCase().indexOf(validSearchVal) > -1;
      }
      return false;
    });
  };

  handleTriggerKeyDown = (event) => {
    const { isShowSelectOptions } = this.state;
    if (isShowSelectOptions) return;
    handleTriggerKeyDown(event, ['Enter', ' ', 'ArrowUp', 'ArrowDown']);
  };

  render() {
    let { className, value, options, placeholder, searchable, searchPlaceholder, noOptionsPlaceholder,
      isLocked, isInModal, addOptionAble, component, optionGroupMinWidth, ariaLabel, role } = this.props;

    const props = isLocked ? {} : { tabIndex: 0, onKeyDown: this.handleTriggerKeyDown };

    return (
      <div
        ref={(node) => this.selector = node}
        className={classnames('seatable-customize-select custom-select',
          { 'focus': this.state.isShowSelectOptions },
          { 'disabled': isLocked },
          className
        )}
        onClick={this.onSelectToggle}
        role={role || 'button'}
        aria-label={ariaLabel}
        aria-expanded={this.state.isShowSelectOptions}
        aria-disabled={isLocked || undefined}
        { ...props }
      >
        <div className="selected-option">
          {value && value.label ?
            <span className="selected-option-show">{value.label}</span>
            : <span className="select-placeholder">{placeholder}</span>
          }
          <span className="d-inline-flex align-items-center"><DTableIcon symbol="down" color='var(--bs-icon-color)'/></span>
        </div>
        {this.state.isShowSelectOptions && !isInModal && (
          <SelectOptionGroup
            className={className}
            minWidth={optionGroupMinWidth}
            value={value}
            addOptionAble={addOptionAble}
            component={component}
            isShowSelected={this.props.isShowSelected}
            target={this.selector}
            options={options}
            onSelectOption={this.props.onSelectOption}
            searchable={searchable}
            searchPlaceholder={searchPlaceholder}
            noOptionsPlaceholder={noOptionsPlaceholder}
            onClickOutside={this.onClick}
            closeSelect={this.closeSelect}
            getFilterOptions={this.getFilterOptions}
            supportMultipleSelect={this.props.supportMultipleSelect}
          />
        )}
        {this.state.isShowSelectOptions && isInModal && (
          <ModalPortal>
            <SelectOptionGroup
              className={className}
              minWidth={optionGroupMinWidth}
              value={value}
              addOptionAble={addOptionAble}
              component={component}
              isShowSelected={this.props.isShowSelected}
              target={this.selector}
              isInModal={isInModal}
              options={options}
              onSelectOption={this.props.onSelectOption}
              searchable={searchable}
              searchPlaceholder={searchPlaceholder}
              noOptionsPlaceholder={noOptionsPlaceholder}
              onClickOutside={this.onClick}
              closeSelect={this.closeSelect}
              getFilterOptions={this.getFilterOptions}
              supportMultipleSelect={this.props.supportMultipleSelect}
            />
          </ModalPortal>
        )}
      </div>
    );
  }
}

DTableCustomizeSelect.propTypes = {
  className: PropTypes.string,
  ariaLabel: PropTypes.string,
  value: PropTypes.object,
  options: PropTypes.array,
  placeholder: PropTypes.string,
  onSelectOption: PropTypes.func,
  isLocked: PropTypes.bool,
  searchable: PropTypes.bool,
  addOptionAble: PropTypes.bool,
  searchPlaceholder: PropTypes.string,
  noOptionsPlaceholder: PropTypes.string,
  component: PropTypes.object,
  supportMultipleSelect: PropTypes.bool,
  isShowSelected: PropTypes.bool,
  optionGroupMinWidth: PropTypes.number,
  isInModal: PropTypes.bool, // if select component in a modal (option group need ModalPortal to show)
  searchRule: PropTypes.func,
};

export default DTableCustomizeSelect;
