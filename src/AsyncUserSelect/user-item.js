import { useMemo } from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import DTableIcon from '../DTableIcon';
import { getLocale } from '../lang';

const UserItem = ({ className, user, deleteUser, enableShowIDInOrgWhenSearchUser = false }) => {
  const name = useMemo(() => user?.name || '', [user]);
  const avatarUrl = useMemo(() => user?.avatar_url || '', [user]);
  const idInOrg = useMemo(() => user?.id_in_org || '', [user]);

  const onDeleteUser = (event) => {
    event.stopPropagation();
    event && event.nativeEvent.stopImmediatePropagation();
    deleteUser(user);
  };

  return (
    <div className={classnames('dtable-ui-user-item', className)} title={name} aria-label={name}>
      <span className="user-avatar">
        <img className="user-avatar-icon" alt={name} src={avatarUrl} />
      </span>
      <span className="user-name text-truncate">{name}</span>
      {(enableShowIDInOrgWhenSearchUser && !deleteUser) && <span className="user-id-in-org text-truncate">({idInOrg})</span>}
      {deleteUser && (
        <span className="user-remove ml-2" onClick={onDeleteUser} title={getLocale('Remove')}>
          <DTableIcon symbol="close" />
        </span>
      )}
    </div>
  );
};

UserItem.propTypes = {
  className: PropTypes.string,
  user: PropTypes.object,
  enableShowIDInOrgWhenSearchUser: PropTypes.bool,
  deleteUser: PropTypes.func,
};

export default UserItem;
