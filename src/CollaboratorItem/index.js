import React, { useEffect, useRef, useState } from 'react';
import { isValidEmail } from 'dtable-utils';
import Collaborator from './collaborator';
import DefaultAvatar from '../assets/images/avatar/default_avatar.png';
import { getLocale } from '../lang';

const CollaboratorItem = ({
  className,
  collaborator: value,
  collaborators,
  queryUser,
  collaboratorsCache = {},
  updateCollaboratorsCache = () => {},
  enableDeleteCollaborator = false,
  onDeleteCollaborator,
}) => {
  const [collaborator, setCollaborator] = useState(null);
  const queryUserRef = useRef(queryUser);
  const updateCollaboratorsCacheRef = useRef(updateCollaboratorsCache);
  queryUserRef.current = queryUser;
  updateCollaboratorsCacheRef.current = updateCollaboratorsCache;

  const matchedFromProps = typeof value === 'string'
    ? (collaborators?.find(c => c.email === value) || collaboratorsCache?.[value] || null)
    : null;

  useEffect(() => {
    let isMounted = true;
    if (!value) {
      isMounted && setCollaborator(null);
      return () => { isMounted = false; };
    }
    if (Object.prototype.toString.call(value).slice(8, -1) === 'Object') {
      isMounted && setCollaborator(value);
      return () => { isMounted = false; };
    }
    if (matchedFromProps) {
      isMounted && setCollaborator(matchedFromProps);
      return () => { isMounted = false; };
    }

    if (value === 'anonymous') {
      const anonymous = {
        email: 'anonymous',
        name: 'anonymous',
        avatar_url: DefaultAvatar,
        name_pinyin: 'anonymous',
      };
      isMounted && setCollaborator(anonymous);
      return () => { isMounted = false; };
    }

    const isEmail = isValidEmail(value);
    const placeholder = {
      email: value,
      name: isEmail ? getLocale('Unknown') : value,
      avatar_url: DefaultAvatar,
    };
    setCollaborator(placeholder);

    const activeQueryUser = queryUserRef.current;
    if (!isEmail || !activeQueryUser) {
      return () => { isMounted = false; };
    }

    activeQueryUser(value, (userMap) => {
      const result = userMap && userMap[value];
      if (!isMounted || !result || typeof result !== 'object' || result.email !== value || typeof result.name !== 'string' || !result.name) {
        return;
      }
      updateCollaboratorsCacheRef.current(result);
      setCollaborator(result);
    });
    return () => { isMounted = false; };
  }, [value, matchedFromProps]);

  if (!collaborator) return null;

  return (
    <Collaborator
      collaborator={collaborator}
      className={className}
      enableDeleteCollaborator={enableDeleteCollaborator}
      onDeleteCollaborator={onDeleteCollaborator}
    />
  );
};

export default CollaboratorItem;
