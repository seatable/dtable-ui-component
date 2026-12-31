import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Input } from 'reactstrap';
import classnames from 'classnames';
import ClickOutside from '../../../ClickOutside';
import DTableIcon from '../../../DTableIcon';

import './index.css';
import isHotkey from 'is-hotkey';

const normalizeTexts = (value) => {
  const isEmpty = item => item === null || item === undefined || item === '';
  if (Array.isArray(value)) return value.filter(item => !isEmpty(item));
  return isEmpty(value) ? [] : [value];
};

const MultipleTextSelector = ({
  value,
  readonly = false,
  onChange,
}, ref) => {
  const [focus, setFocus] = useState(false);
  const [text, setText] = useState('');
  const [texts, setTexts] = useState(normalizeTexts(value));

  const inputRef = useRef(null);

  useEffect(() => {
    setTexts(normalizeTexts(value));
  }, [value]);

  const handleClick = useCallback((event) => {
    event.stopPropagation();
    event.nativeEvent.stopImmediatePropagation();
    if (readonly) return;
    setFocus(true);
    if (!inputRef.current) return;
    inputRef.current.focus();
  }, [readonly]);

  const handleRemove = useCallback((event, indexToRemove) => {
    event.stopPropagation();
    event.nativeEvent.stopImmediatePropagation();
    const newTexts = [...texts.slice(0, indexToRemove), ...texts.slice(indexToRemove + 1)];
    setTexts(newTexts);
    onChange && onChange(newTexts);
  }, [texts, onChange]);

  const onEmailChange = useCallback((event) => {
    const newValue = event.target.value;
    if (newValue === text) return;

    const { isComposing, inputType } = event.nativeEvent || {};
    if (isComposing || inputType === 'insertCompositionText' || inputType === 'insertFromComposition') {
      setText(newValue);
      return;
    }

    // Pasted text is literal, so backslashes and semicolons keep their original value.
    if (inputType === 'insertFromPaste') {
      setText(newValue);
      return;
    }

    // Prefix a trailing semicolon with a backslash to enter it as part of the value.
    if (/\\[;；]$/.test(newValue)) {
      setText(newValue.slice(0, -2) + newValue.slice(-1));
      return;
    }
    if (newValue.endsWith(';') || newValue.endsWith('；')) {
      const newText = newValue.slice(0, -1).trim();
      if (!newText || texts.includes(newText)) {
        setText('');
        return;
      }
      const newTexts = [...texts, newText];
      setTexts(newTexts);
      setText('');
      onChange && onChange(newTexts);
      return;
    }
    setText(newValue);
  }, [text, texts, onChange]);

  const formatToEmail = useCallback(() => {
    const newEmail = text.trim();
    if (!newEmail || texts.includes(newEmail)) {
      setText('');
      return texts;
    }

    const newEmails = [...texts, newEmail];
    setTexts(newEmails);
    setText('');
    onChange && onChange(newEmails);
    return newEmails;
  }, [text, texts, onChange]);

  const onKeyDown = useCallback((event) => {
    event.stopPropagation();
    if (event.nativeEvent.isComposing) return;
    if (isHotkey('enter', event)) {
      const newText = text.trim();
      if (newText && !texts.includes(newText)) {
        const newTexts = [...texts, newText];
        setTexts(newTexts);
        setText('');
        onChange && onChange(newTexts);
        return;
      }
    }
  }, [text, texts, onChange]);

  useImperativeHandle(ref, () => ({
    getValue: formatToEmail,
  }), [formatToEmail]);

  return (
    <ClickOutside onClickOutside={() => setFocus(false)}>
      <div
        className={classnames('seatable-multiple-text-selector form-control', {
          'focus': focus,
          'readonly': readonly,
          'invalid': texts.length === 0,
        })}
        onClick={handleClick}
      >
        {texts.length > 0 && texts.map((text, index) => {
          const displayText = String(text);
          return (
            <div className={classnames('seatable-multiple-text-item', { 'cursor-pointer': !readonly })} key={`${displayText}_${index}`} title={displayText}>
              <div className="flex-1 text-truncate seatable-multiple-text-value">{displayText}</div>
              {!readonly && (
                <div className="link-item-remove seatable-icon-btn" onClick={(event) => handleRemove(event, index)}>
                  <DTableIcon symbol="close" />
                </div>
              )}
            </div>
          );
        })}
        {!readonly && (
          <Input
            innerRef={inputRef}
            className="seatable-multiple-text-input"
            value={text}
            onChange={onEmailChange}
            onFocus={() => setFocus(true)}
            onKeyDown={onKeyDown}
            onBlur={formatToEmail}
          />
        )}
      </div>
    </ClickOutside>
  );
};

export default forwardRef(MultipleTextSelector);
