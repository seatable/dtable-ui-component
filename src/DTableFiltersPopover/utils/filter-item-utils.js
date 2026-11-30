import React, { Fragment } from 'react';
import DTableColumnIcon from '../../DTableColumnIcon';
import { getLocale } from '../../lang';

const stripTrailingEllipsis = (text) => {
  if (typeof text !== 'string' || !text.endsWith('...')) {
    return text;
  }
  return text.slice(0, -3).trimEnd();
};

class FilterItemUtils {

  static generatorColumnOption(column, useNewIcon) {
    if (!column) return null;
    const { name } = column;
    return {
      value: { column },
      label: (
        <Fragment>
          <span className="filter-header-icon">
            <DTableColumnIcon column={column} useNewIcon={useNewIcon} />
          </span>
          <span className='select-option-name' title={name} aria-label={name} >
            {name}
          </span>
        </Fragment>
      )
    };
  }

  static generatorPredicateOption(filterPredicate, isActive = false) {
    // When an option is selected and shown in the select component, the ellipsis at the end of the predicate text is not displayed.
    const localeText = getLocale(filterPredicate);
    const translatedPredicateText = isActive ? stripTrailingEllipsis(localeText) : localeText;
    return {
      value: { filterPredicate },
      label: <span className='select-option-name'>{translatedPredicateText}</span>
    };
  }

  static generatorTermModifierOption(filterTermModifier, isActive = false) {
    const FILTER_TERM_MODIFIER_SHOW = {
      'today': getLocale('today'),
      'tomorrow': getLocale('tomorrow'),
      'yesterday': getLocale('yesterday'),
      'one_week_ago': getLocale('one_week_ago'),
      'one_week_from_now': getLocale('one_week_from_now'),
      'one_month_ago': getLocale('one_month_ago'),
      'one_month_from_now': getLocale('one_month_from_now'),
      'number_of_days_ago': getLocale('number_of_days_ago'),
      'number_of_days_from_now': getLocale('number_of_days_from_now'),
      'exact_date': getLocale('exact_date'),
      'the_past_week': getLocale('last_week'),
      'the_past_month': getLocale('last_month'),
      'the_past_year': getLocale('last_year'),
      'the_next_week': getLocale('the_next_week'),
      'the_next_month': getLocale('the_next_month'),
      'the_next_year': getLocale('the_next_year'),
      'the_next_numbers_of_days': getLocale('the_next_numbers_of_days'),
      'the_past_numbers_of_days': getLocale('the_past_numbers_of_days'),
      'this_week': getLocale('this_week'),
      'this_month': getLocale('this_month'),
      'this_year': getLocale('this_year')
    };
    const filterTermModifierText = FILTER_TERM_MODIFIER_SHOW[filterTermModifier];

    // When an option is selected and shown in the select component, the ellipsis at the end of the term modifier text is not displayed.
    const localeTermModifierText = getLocale(filterTermModifierText);
    const translatedTermModifierText = isActive ? stripTrailingEllipsis(localeTermModifierText) : localeTermModifierText;
    return {
      value: { filterTermModifier },
      label: <span className='select-option-name'>{translatedTermModifierText}</span>
    };
  }

  static generatorSingleSelectOption(option, selectedOption) {
    return {
      value: { columnOption: option },
      label: (
        <div className='select-option-name single-select-option-name'>
          <div className="single-select-option" style={{ background: option.color, color: option.textColor || null }} title={option.name} aria-label={option.name}>{option.name}</div>
        </div>
      )
    };
  }

  static generatorMultipleSelectOption(option, filterTerm) {
    return {
      value: option,
      label: (
        <div className='select-option-name multiple-option-name'>
          <div className="multiple-select-option" style={{ background: option.color, color: option.textColor }} title={option.name} aria-label={option.name}>{option.name}</div>
        </div>
      )
    };
  }

  static generatorConjunctionOptions() {
    return [
      {
        value: { filterConjunction: 'And' },
        label: (<span className='select-option-name'>{getLocale('And')}</span>)
      },
      {
        value: { filterConjunction: 'Or' },
        label: (<span className='select-option-name'>{getLocale('Or')}</span>)
      }
    ];
  }

  static getActiveConjunctionOption(conjunction) {
    if (conjunction === 'And') {
      return {
        value: { filterConjunction: 'And' },
        label: (<span className='select-option-name'>{getLocale('And')}</span>)
      };
    }
    return {
      value: { filterConjunction: 'Or' },
      label: (<span className='select-option-name'>{getLocale('Or')}</span>)
    };
  }
}

export default FilterItemUtils;
