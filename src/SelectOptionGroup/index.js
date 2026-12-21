import React, { Component } from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import ClickOutside from '../ClickOutside';
import DTableCustomizeSearchInput from '../DTableCustomizeSearchInput';
import DTableIcon from '../DTableIcon';
import Option from './option';
import KeyCodes from './KeyCodes';

import './index.css';

const OPTION_HEIGHT = 32;

class SelectOptionGroup extends Component {

  constructor(props) {
    super(props);
    this.state = {
      searchVal: '',
      activeIndex: -1,
      disableHover: false,
    };
    this.filterOptions = null;
    this.timer = null;
    this.searchInputRef = React.createRef();
  }

  componentDidMount() {
    window.addEventListener('keydown', this.onHotKey);
    setTimeout(() => {
      this.resetMenuStyle();
    }, 1);
  }

  componentWillUnmount() {
    this.filterOptions = null;
    this.timer && clearTimeout(this.timer);
    window.removeEventListener('keydown', this.onHotKey);
  }

  resetMenuStyle = () => {
    if (!this.optionGroupRef) return;
    const { isInModal, position } = this.props;
    const { top, left, width, height } = this.optionGroupRef.getBoundingClientRect();
    if (isInModal) {
      if (position.y + position.height + 4 + height > window.innerHeight) {
        this.optionGroupRef.style.top = Math.max(8, position.y - height - 4) + 'px';
      }
      if (left + width > window.innerWidth - 8) {
        this.optionGroupRef.style.left = Math.max(8, window.innerWidth - width - 8) + 'px';
      }
      this.optionGroupRef.style.opacity = 1;
      this.searchInputRef.current && this.searchInputRef.current.inputRef.focus();
    } else {
      if (height + top > window.innerHeight) {
        const borderWidth = 2;
        this.optionGroupRef.style.top = -1 * (height + borderWidth + 4) + 'px';
      }
      if (left + width > window.innerWidth - 8) {
        this.optionGroupRef.style.left = (window.innerWidth - width - left - 8) + 'px';
      }
    }
  };

  onHotKey = (event) => {
    const keyCode = event.keyCode;
    if (keyCode === KeyCodes.UpArrow) {
      this.onPressUp();
    } else if (keyCode === KeyCodes.DownArrow) {
      this.onPressDown();
    } else if (keyCode === KeyCodes.Enter) {
      let option = this.filterOptions && this.filterOptions[this.state.activeIndex];
      if (option) {
        this.selectOption(option.value);
      }
    } else if (keyCode === KeyCodes.Tab || keyCode === KeyCodes.Escape) {
      this.props.closeSelect();
    }
  };

  selectOption = (value, event) => {
    const { onSelectOption, closeSelect, supportMultipleSelect } = this.props;
    onSelectOption(value, event);
    if (!supportMultipleSelect) {
      closeSelect();
    }
  };

  onPressUp = () => {
    if (this.state.activeIndex > 0) {
      this.setState({ activeIndex: this.state.activeIndex - 1 }, () => {
        this.scrollContent();
      });
    }
  };

  onPressDown = () => {
    if (this.filterOptions && this.state.activeIndex < this.filterOptions.length - 1) {
      this.setState({ activeIndex: this.state.activeIndex + 1 }, () => {
        this.scrollContent();
      });
    }
  };

  onMouseDown = (e) => {
    const { isInModal } = this.props;
    // prevent event propagation when click option or search input
    if (isInModal) {
      e.stopPropagation();
      e.nativeEvent.stopImmediatePropagation();

      // ClickOutside set isClickedInside to true via mouse down capture first
      // Set isClickedInside to false after mouse down
      this.clickOutsideRef && this.clickOutsideRef.setClickedInsideStatus(false);
    }
  };

  scrollContent = () => {
    const { offsetHeight, scrollTop } = this.optionGroupContentRef;
    this.setState({ disableHover: true });
    this.timer = setTimeout(() => {
      this.setState({ disableHover: false });
    }, 500);
    if (this.state.activeIndex * OPTION_HEIGHT === 0) {
      this.optionGroupContentRef.scrollTop = 0;
      return;
    }

    if (this.state.activeIndex * OPTION_HEIGHT < scrollTop) {
      this.optionGroupContentRef.scrollTop = scrollTop - OPTION_HEIGHT;
    }
    else if (this.state.activeIndex * OPTION_HEIGHT > offsetHeight + scrollTop) {
      this.optionGroupContentRef.scrollTop = scrollTop + OPTION_HEIGHT;
    }
  };

  changeIndex = (index) => {
    this.setState({ activeIndex: index });
  };

  onChangeSearch = (searchVal) => {
    let value = searchVal || '';
    if (value !== this.state.searchVal) {
      this.setState({ searchVal: value, activeIndex: -1, });
    }
  };

  clearSearch = () => {
    this.setState({ searchVal: '', activeIndex: -1, });
  };

  renderOptGroup = (searchVal) => {
    let { noOptionsPlaceholder, value } = this.props;
    this.filterOptions = this.props.getFilterOptions(searchVal);
    if (this.filterOptions.length === 0) {
      return (
        <div className="none-search-result">{noOptionsPlaceholder}</div>
      );
    }
    return this.filterOptions.map((opt, i) => {
      let key = opt.value.column ? opt.value.column.key : i;
      let isActive = this.state.activeIndex === i;
      let isSelected = false;
      if (value) {
        // Handle both single value and array of values
        if (Array.isArray(value.value)) {
          isSelected = value.value.includes(opt.value);
        } else {
          isSelected = opt.value === value.value || JSON.stringify(opt.value) === JSON.stringify(value.value);
        }
      }
      return (
        <Option
          key={key}
          index={i}
          isActive={isActive}
          value={opt.value}
          onSelectOption={this.selectOption}
          changeIndex={this.changeIndex}
          supportMultipleSelect={this.props.supportMultipleSelect}
          disableHover={this.state.disableHover}
        >
          <div className='select-label'>{opt.label}</div>
          {isSelected && <DTableIcon symbol="check-mark" className="seatable-check-color" />}
        </Option>
      );
    });
  };

  render() {
    const { searchable, searchPlaceholder, top, left, minWidth, value, isShowSelected, isInModal, position,
      className, addOptionAble, component } = this.props;
    const { AddOption } = component || {};
    let { searchVal } = this.state;
    const resolvedMinWidth = Math.max(minWidth || 0, 200);
    let style = { top: top || 0, left: left || 0 };
    if (minWidth) {
      style = { top: top || 0, left: left || 0, minWidth: resolvedMinWidth };
    }
    if (isInModal) {
      style = {
        position: 'fixed',
        left: position.x,
        top: position.y + position.height,
        minWidth: Math.max(position.width, resolvedMinWidth),
        opacity: 0,
      };
    }
    style.top = style.top + 4;
    const selectedHeaderContent = isShowSelected && value ? (value.selectedLabel || value.label) : null;
    return (
      <ClickOutside ref={ref => this.clickOutsideRef = ref} onClickOutside={this.props.onClickOutside}>
        <div
          className={classnames(
            'seatable-option-group',
            className ? 'seatable-option-group-' + className : '',
            {
              'pt-0': isShowSelected,
              'has-selected-header': isShowSelected,
            }
          )}
          ref={(ref) => this.optionGroupRef = ref}
          style={style}
          onMouseDown={this.onMouseDown}
        >
          {selectedHeaderContent &&
            <div className="editor-list-delete" onClick={(e) => e.stopPropagation()}>{selectedHeaderContent}</div>
          }
          {searchable && (
            <div className="seatable-select-search">
              <DTableCustomizeSearchInput
                className="option-search-control"
                placeholder={searchPlaceholder}
                onChange={this.onChangeSearch}
                clearValue={this.clearSearch}
                autoFocus={true}
                isClearable={true}
                ref={this.searchInputRef}
              />
            </div>
          )}
          <div className="seatable-option-group-content" ref={(ref) => this.optionGroupContentRef = ref}>
            {this.renderOptGroup(searchVal)}
          </div>
          {addOptionAble && AddOption}
        </div>
      </ClickOutside>
    );
  }
}

SelectOptionGroup.propTypes = {
  top: PropTypes.number,
  left: PropTypes.number,
  minWidth: PropTypes.number,
  options: PropTypes.array,
  onSelectOption: PropTypes.func,
  searchable: PropTypes.bool,
  addOptionAble: PropTypes.bool,
  component: PropTypes.object,
  searchPlaceholder: PropTypes.string,
  noOptionsPlaceholder: PropTypes.string,
  onClickOutside: PropTypes.func.isRequired,
  closeSelect: PropTypes.func.isRequired,
  getFilterOptions: PropTypes.func.isRequired,
  supportMultipleSelect: PropTypes.bool,
  value: PropTypes.object,
  isShowSelected: PropTypes.bool,
  stopClickEvent: PropTypes.bool,
  isInModal: PropTypes.bool,
  position: PropTypes.object,
  className: PropTypes.string,
};

export default SelectOptionGroup;
