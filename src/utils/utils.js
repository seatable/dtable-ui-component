import { ARRAY_FORMAT_COLUMNS } from '../constants';
import { isInternalURL, imageCheck } from './url';

export const debounce = (fn, wait) => {
  let timeout = null;
  return function () {
    if (timeout !== null) clearTimeout(timeout);
    timeout = setTimeout(fn, wait);
  };
};

export const throttle = (func, delay) => {
  let timer = null;
  let startTime = Date.now();
  return function () {
    let curTime = Date.now();
    let remaining = delay - (curTime - startTime);
    let context = this;
    let args = arguments;
    clearTimeout(timer);
    if (remaining <= 0) {
      func.apply(context, args);
      startTime = Date.now();
    } else {
      timer = setTimeout(func, remaining);
    }
  };
};

export const isMac = () => {
  const platform = navigator.platform;
  // eslint-disable-next-line eqeqeq
  return (platform == 'Mac68K') || (platform == 'MacPPC') || (platform == 'Macintosh') || (platform == 'MacIntel');
};

export const isQQBuiltInBrowser = () => {
  const userAgent = navigator.userAgent.toLowerCase();
  return userAgent.indexOf(' qq') > -1 && userAgent.indexOf('mqqbrowser') < 0;
};

export const isIPhone = () => {
  const userAgent = navigator.userAgent.toLowerCase();
  return /iphone/gi.test(userAgent);
};

export const downloadFile = (downloadUrl) => {
  const downloadFrame = document.getElementById('dtableUiComponentDownloadFrame');
  if (downloadFrame != null) {
    document.body.removeChild(downloadFrame);
  }
  let iframe = document.createElement('iframe');
  iframe.setAttribute('id', 'dtableUiComponentDownloadFrame');
  iframe.style.display = 'none';
  iframe.src = downloadUrl;
  document.body.appendChild(iframe);
};

export const downloadFiles = (downloadUrlList, config) => {
  const downloadFrame = document.getElementById('dtableUiComponentDownloadFrame');
  if (downloadFrame != null) {
    document.body.removeChild(downloadFrame);
  }
  downloadUrlList.forEach((url, index) => {
    if (!isInternalURL(url, config) && imageCheck(url.replace('?dl=1', ''))) {
      window.open(url);
    } else {
      const path = url;
      let timer1 = setTimeout(function (path) {
        return function () {
          let iframe = document.createElement('iframe');
          iframe.setAttribute('id', 'dtableUiComponentDownloadFrame');
          iframe.style.display = 'none';
          iframe.src = path;
          document.body.appendChild(iframe);
          let timer2 = setTimeout(function () {
            iframe.remove();
            clearTimeout(timer2);
          }, 5000);
          clearTimeout(timer1);
        };
      }(path), 1000 * index);
    }
  });
};

export const getEventClassName = (e) => {
  // svg mouseEvent event.target.className is an object
  if (!e || !e.target) return '';
  return e.target.getAttribute('class') || '';
};

export const getTrimmedString = (value) => {
  return (typeof value === 'string') ? value.trim() : '';
};

export const isFunction = (functionToCheck) => {
  const getType = {};
  return functionToCheck && getType.toString.call(functionToCheck) === '[object Function]';
};

export const isValidCellValue = (value) => {
  if (value === undefined) return false;
  if (value === null) return false;
  if (value === '') return false;
  if (JSON.stringify(value) === '{}') return false;
  if (JSON.stringify(value) === '[]') return false;
  return true;
};

const ALLOWED_URL_PROTOCOLS = ['http:', 'https:'];
const URL_SCHEME_REG = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//;

export const isValidUrl = (url) => {
  if (typeof url !== 'string') {
    return false;
  }
  try {
    const parsedUrl = new URL(url);
    return ALLOWED_URL_PROTOCOLS.includes(parsedUrl.protocol);
  } catch {
    return false;
  }
};

export const normalizeUrl = (url) => {
  const trimmedUrl = typeof url === 'string' ? url.trim() : '';
  if (!trimmedUrl) {
    return '';
  }
  if (!isValidUrl(trimmedUrl) && !URL_SCHEME_REG.test(trimmedUrl)) {
    return `http://${trimmedUrl}`;
  }
  return trimmedUrl;
};

export const openUrlLink = (url) => {
  if (typeof url !== 'string') {
    throw new Error('Invalid URL');
  }
  const parsedUrl = new URL(url);
  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    throw new Error('Invalid URL protocol');
  }
  const safeUrl = parsedUrl.href;
  if (!safeUrl.startsWith('http://') && !safeUrl.startsWith('https://')) {
    throw new Error('Invalid URL');
  }
  const a = document.createElement('a');
  a.href = safeUrl;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};

const EMAIL_LOCAL_ATOM_REG = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+$/;
const EMAIL_DOMAIN_LABEL_REG = /^[A-Za-z0-9-]+$/;

const parseValidEmail = (email) => {
  const trimmedEmail = typeof email === 'string' ? email.trim() : '';
  const atIndex = trimmedEmail.indexOf('@');
  if (atIndex <= 0 || atIndex !== trimmedEmail.lastIndexOf('@')) {
    return null;
  }
  const localPart = trimmedEmail.slice(0, atIndex);
  const domain = trimmedEmail.slice(atIndex + 1);
  if (localPart.length > 64 || domain.length === 0 || domain.length > 255) {
    return null;
  }
  const localSegments = localPart.split('.');
  if (!localSegments.every((segment) => EMAIL_LOCAL_ATOM_REG.test(segment))) {
    return null;
  }
  const domainLabels = domain.split('.');
  if (domainLabels.length < 2) {
    return null;
  }
  const isValidDomain = domainLabels.every((label) => (
    label.length > 0 &&
    label.length <= 63 &&
    !label.startsWith('-') &&
    !label.endsWith('-') &&
    EMAIL_DOMAIN_LABEL_REG.test(label)
  ));
  if (!isValidDomain) {
    return null;
  }
  return { localPart, domain };
};

export const openEmailLink = (email) => {
  const parsedEmail = parseValidEmail(email);
  if (!parsedEmail) {
    return;
  }
  const { localPart, domain } = parsedEmail;
  window.location.href = `mailto:${encodeURIComponent(localPart)}@${encodeURIComponent(domain)}`;
};

export const getErrorMsg = (error) => {
  let errorMsg = '';
  if (error.response) {
    if (error.response.status === 403) {
      errorMsg = 'Permission_denied';
    } else if (error.response.data && error.response.data['error_msg']) {
      errorMsg = error.response.data['error_msg'];
    } else if (error.response.data && error.response.data['error_message']) {
      errorMsg = error.response.data['error_message'];
    } else {
      errorMsg = 'Error';
    }
  } else {
    if (typeof error === 'object' && error.name) {
      errorMsg = error.name;
    } else {
      errorMsg = 'Please_check_the_network';
    }
    // eslint-disable-next-line
    console.log(error);
  }
  return errorMsg;
};

export function isArrayFormatColumn(columnType) {
  return ARRAY_FORMAT_COLUMNS.includes(columnType);
}

export const getFormulaArrayValue = (value) => {
  if (!Array.isArray(value)) return [];
  return value
    .map(item => {
      if (Object.prototype.toString.call(item) !== '[object Object]') {
        return item;
      }
      if (!Object.prototype.hasOwnProperty.call(item, 'display_value')) return item;
      const { display_value } = item;
      if (!Array.isArray(display_value) || display_value.length === 0) return display_value;
      return display_value.map(i => {
        if (Object.prototype.toString.call(i) === '[object Object]') {
          if (!Object.prototype.hasOwnProperty.call(i, 'display_value')) return i;
          const { display_value } = i;
          return display_value;
        }
        return i;
      });
    })
    .filter(item => isValidCellValue(item));
};
