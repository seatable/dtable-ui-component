import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { FILTER_PREDICATE_TYPE, searchCollaborators } from 'dtable-utils';
import CollaboratorItem from '../../../CollaboratorItem';
import CollaboratorFormatter from '../../../CollaboratorFormatter';
import DTableCustomizeSelect from '../../../DTableCustomizeSelect';
import { getLocale } from '../../../lang';

import './index.css';

const propTypes = {
  filterIndex: PropTypes.number,
  filterTerm: PropTypes.oneOfType([PropTypes.array, PropTypes.string]), // Make the current bug execution the correct code, this can restore in this Component
  filter_predicate: PropTypes.string,
  collaborators: PropTypes.array,
  onSelectCollaborator: PropTypes.func,
  readonly: PropTypes.bool,
  placeholder: PropTypes.string,
  isInModal: PropTypes.bool,
  readOnly: PropTypes.bool,
  queryUser: PropTypes.func,
  collaboratorsCache: PropTypes.object,
  updateCollaboratorsCache: PropTypes.func,
};

class CollaboratorFilter extends Component {

  constructor(props) {
    super(props);
    this.supportMultipleSelectOptions = [
      FILTER_PREDICATE_TYPE.HAS_ANY_OF,
      FILTER_PREDICATE_TYPE.HAS_ALL_OF,
      FILTER_PREDICATE_TYPE.HAS_NONE_OF,
      FILTER_PREDICATE_TYPE.IS_EXACTLY,
    ];
    const { collaborators } = props;
    this.options = Array.isArray(collaborators) ? collaborators.map((collaborator) => {
      return {
        value: collaborator.email,
        raw: collaborator,
        label: (
          <CollaboratorItem collaborator={collaborator} className="m-0" />
        )
      };
    }) : [];
    this.searchRule = (raw, searchVal) => {
      const collaborator = searchCollaborators([raw], searchVal);
      return collaborator.length > 0;
    };
  }

  render() {
    const {
      filterTerm, collaborators, placeholder, filter_predicate, isInModal, readOnly,
      onSelectCollaborator, queryUser, collaboratorsCache, updateCollaboratorsCache,
    } = this.props;
    const isSupportMultipleSelect = this.supportMultipleSelectOptions.indexOf(filter_predicate) > -1 ? true : false;
    const selectCollaborators = Array.isArray(filterTerm) && filterTerm.length > 0 ? collaborators.filter(col => filterTerm.includes(col.email)) : [];
    const selectCollaboratorEmails = selectCollaborators.length > 0 ? selectCollaborators.map(item => item.email) : [];
    let value = selectCollaborators.length > 0 ? {
      value: selectCollaboratorEmails,
      label: (
        <CollaboratorFormatter
          value={selectCollaboratorEmails}
          containerClassName="seatable-collaborator-selector-value"
          collaboratorClassName="m-0"
          collaborators={collaborators}
          enableDeleteCollaborator={!readOnly}
          onDeleteCollaborator={collaborator => onSelectCollaborator(collaborator.email)}
          queryUser={queryUser}
          collaboratorsCache={collaboratorsCache}
          updateCollaboratorsCache={updateCollaboratorsCache}
        />
      )
    } : {};
    return (
      <DTableCustomizeSelect
        className="collaborator-selector"
        value={value}
        onSelectOption={onSelectCollaborator}
        options={this.options}
        placeholder={placeholder}
        isLocked={readOnly}
        supportMultipleSelect={isSupportMultipleSelect}
        searchable={true}
        searchPlaceholder={getLocale('Search_collaborator')}
        noOptionsPlaceholder={getLocale('No_collaborators_available')}
        searchRule={this.searchRule}
        isShowSelected={true}
        isInModal={isInModal}
      />
    );
  }
}

CollaboratorFilter.propTypes = propTypes;

export default CollaboratorFilter;
