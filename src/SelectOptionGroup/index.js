import React, { Component } from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import { isNumber } from 'dtable-utils';
import ClickOutside from '../ClickOutside';
import DTableCustomizeSearchInput from '../DTableCustomizeSearchInput';
import DTableIcon from '../DTableIcon';
import Option from './option';
import KeyCodes from './KeyCodes';
import { getMenuPlacement } from './placement';
import { getTarget } from '../utils/dom';

import './index.css';

const INDENT = 4;

const initOffset = (offset) => {
  if (!offset && offset !== 0) return [0, INDENT];
  if (isNumber(offset)) return [offset, offset];
  if (Array.isArray(offset)) {
    if (offset.length === 0) return [0, INDENT];
    if (offset.length === 1) return [offset[0], offset[0]];
    return [offset[0], offset[1]];
  }
  return [0, INDENT];
};

const getInitStyle = (props) => {
  const { minWidth, isInModal, target } = props;
  const offset = initOffset(props.offset);
  const targetElement = getTarget(target);
  if (!targetElement) {
    const fallbackStyle = isInModal ? {
      position: 'fixed',
      left: 0,
      top: offset[1],
      opacity: 0,
    } : {
      left: offset[0],
      top: offset[1],
    };
    if (minWidth) {
      fallbackStyle.minWidth = minWidth;
    }
    return fallbackStyle;
  }
  const targetPosition = targetElement.getBoundingClientRect();
  const style = isInModal ? {
    position: 'fixed',
    left: targetPosition.x,
    top: targetPosition.y + targetPosition.height + offset[1],
    minWidth: Math.max(targetPosition.width, minWidth || 0),
    opacity: 0,
  } : {
    left: offset[0],
    top: targetPosition.height + offset[1],
  };
  if (!isInModal && minWidth) {
    style.minWidth = `max(100%, ${minWidth}px)`;
  }
  return style;
};

class SelectOptionGroup extends Component {

  constructor(props) {
    super(props);
    this.state = {
      searchVal: '',
      activeIndex: -1,
      disableHover: false,
      placement: 'bottom'
    };
    this.filterOptions = null;
    this.timer = null;
    this.initStyle = getInitStyle(props);
    this.isFlipped = false;
  }

  componentDidMount() {
    this.previousFocus = document.activeElement;
    window.addEventListener('keydown', this.onHotKey);
    if (this.props.isInModal) {
      window.addEventListener('resize', this.onWindowResize);
      document.addEventListener('scroll', this.onDocumentScroll, true);
      this.observeTarget();
    }
    if (!this.props.searchable) {
      this.optionsContainerRef?.focus({ preventScroll: true });
    }
    setTimeout(() => this.resetMenuStyle(false), 1);
  }

  componentDidUpdate(prevProps, prevState) {
    if (!this.props.isInModal) return;
    if (prevProps.target !== this.props.target) {
      this.disconnectTargetObserver();
      this.observeTarget();
      this.resetMenuStyle(true);
    }
  }

  componentWillUnmount() {
    this.restoreTriggerFocus();
    this.filterOptions = null;
    this.timer && clearTimeout(this.timer);
    window.removeEventListener('keydown', this.onHotKey);
    if (this.props.isInModal) {
      window.removeEventListener('resize', this.onWindowResize);
      document.removeEventListener('scroll', this.onDocumentScroll, true);
      this.disconnectTargetObserver();
    }
  }

  restoreTriggerFocus = () => {
    if (!this.optionsContainerRef?.contains(document.activeElement)) return;
    const target = getTarget(this.props.target);
    const restore = target?.closest('input, button, select, textarea, a[href], [tabindex]') || this.previousFocus;
    if (restore?.isConnected) restore.focus({ preventScroll: true });
  };

  getTargetPosition = () => {
    const { target } = this.props;
    const targetElement = getTarget(target);
    return targetElement ? targetElement.getBoundingClientRect() : null;
  };

  observeTarget = () => {
    const target = getTarget(this.props.target);
    if (!target || typeof ResizeObserver === 'undefined') return;
    this.targetObserver = new ResizeObserver(this.onTargetResize);
    this.targetObserver.observe(target);
  };

  disconnectTargetObserver = () => {
    this.targetObserver && this.targetObserver.disconnect();
    this.targetObserver = null;
  };

  onWindowResize = () => {
    this.resetMenuStyle(Boolean(this.state.searchVal));
  };

  onDocumentScroll = () => {
    this.resetMenuStyle(Boolean(this.state.searchVal));
  };

  onTargetResize = () => {
    this.resetMenuStyle(false);
  };

  resetMenuStyle = (keepFlipped) => {
    if (!this.optionsContainerRef) return;
    const { isInModal, minWidth } = this.props;
    const position = this.getTargetPosition();
    const offset = initOffset(this.props.offset);
    const { top, left, width, height } = this.optionsContainerRef.getBoundingClientRect();
    if (isInModal) {
      if (!position) return;
      const modalLeft = position.x + width > window.innerWidth - 8
        ? Math.max(8, window.innerWidth - width - 8)
        : position.x;
      this.optionsContainerRef.style.left = modalLeft + 'px';
      this.optionsContainerRef.style.minWidth = Math.max(position.width, minWidth || 0) + 'px';
      const placement = getMenuPlacement({
        position,
        viewportHeight: window.innerHeight,
        offset: offset[1],
        menuHeight: height,
        isFlipped: this.isFlipped,
        keepFlipped,
      });
      this.isFlipped = placement.isFlipped;
      if (this.isFlipped) {
        this.optionsContainerRef.style.top = 'unset';
        this.optionsContainerRef.style.bottom = (window.innerHeight - position.top + offset[1]) + 'px';
        this.optionsContainerRef.style.maxHeight = placement.maxHeight + 'px';
        this.setState({ placement: 'bottom' });
      } else {
        this.optionsContainerRef.style.top = (position.y + position.height + offset[1]) + 'px';
        this.optionsContainerRef.style.bottom = 'unset';
        this.optionsContainerRef.style.maxHeight = placement.maxHeight + 'px';
        this.setState({ placement: 'top' });
      }
      this.optionsContainerRef.style.opacity = 1;
      this.searchInputRef && this.searchInputRef?.setFocus();
      return;
    }
    if (height + top > window.innerHeight) {
      const { height: parentNodeHeight, top: parentNodeTop } = this.optionsContainerRef.parentNode.getBoundingClientRect();
      this.optionsContainerRef.style.top = 'unset';
      this.optionsContainerRef.style.bottom = parentNodeHeight + offset[1] + 'px';
      setTimeout(() => {
        const { top } = this.optionsContainerRef.getBoundingClientRect();
        if (top < 0) {
          this.optionsContainerRef.style.maxHeight = parentNodeTop - offset[1] - 10 + 'px';
        }
      }, 1);
      this.setState({ placement: 'bottom' });
    } else {
      this.setState({ placement: 'top' });
    }
    if (left + width > window.innerWidth - 8) {
      this.optionsContainerRef.style.left = (window.innerWidth - width - left - 8) + 'px';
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
        const { onSelectOption, closeSelect, supportMultipleSelect } = this.props;
        if (!supportMultipleSelect) {
          // A portal detaches the focused menu before its children unmount.
          this.restoreTriggerFocus();
        }
        onSelectOption(option.value);
        if (!supportMultipleSelect) {
          closeSelect();
        }
      }
    } else if (keyCode === KeyCodes.Tab || keyCode === KeyCodes.Escape) {
      this.restoreTriggerFocus();
      this.props.closeSelect();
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
    const list = this.optionGroupContentRef;
    const active = list?.querySelector('.seatable-select-option-active');
    if (!active) return;

    this.setState({ disableHover: true });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.setState({ disableHover: false });
    }, 500);

    const activeBounds = active.getBoundingClientRect();
    const listTop = list.getBoundingClientRect().top + list.clientTop;
    const listBottom = listTop + list.clientHeight;
    if (activeBounds.top < listTop) {
      list.scrollTop += activeBounds.top - listTop;
    } else if (activeBounds.bottom > listBottom) {
      list.scrollTop += activeBounds.bottom - listBottom;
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
    let { noOptionsPlaceholder, onSelectOption, value } = this.props;
    this.filterOptions = this.props.getFilterOptions(searchVal);
    if (this.filterOptions.length === 0) {
      return (
        <div className="none-search-result">{noOptionsPlaceholder}</div>
      );
    }
    return this.filterOptions.map((opt, i) => {
      const primitiveKey = (typeof opt?.value === 'string' && opt.value !== '') || typeof opt?.value === 'number'
        ? opt.value
        : null;
      let key = opt?.value?.column?.key ?? opt?.value?.key ?? opt?.value?.id ?? opt?.value?.columnOption?.id ?? primitiveKey ?? i;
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
          onSelectOption={onSelectOption}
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
    const { searchable, searchPlaceholder, isShowSelected, className, addOptionAble, AddOption, component, value } = this.props;
    const effectiveAddOption = AddOption || component?.AddOption;
    const { searchVal, placement } = this.state;
    const selectedHeaderContent = isShowSelected && value ? (value.selectedLabel || value.label) : null;
    return (
      <ClickOutside ref={ref => this.clickOutsideRef = ref} onClickOutside={this.props.onClickOutside}>
        <div
          className={classnames(
            'seatable-option-group',
            className ? 'seatable-option-group-' + className : '',
            `placement-${placement}`,
            {
              'pt-0': isShowSelected,
              'has-selected-header': isShowSelected,
            }
          )}
          ref={(ref) => this.optionsContainerRef = ref}
          tabIndex={-1}
          style={this.initStyle}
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
                ref={ref => this.searchInputRef = ref}
              />
            </div>
          )}
          <div className="seatable-option-group-content" ref={(ref) => this.optionGroupContentRef = ref}>
            {this.renderOptGroup(searchVal)}
          </div>
          {addOptionAble && effectiveAddOption}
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
