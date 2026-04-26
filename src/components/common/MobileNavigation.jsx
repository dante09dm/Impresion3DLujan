import { WhatsAppOutlined } from '@ant-design/icons';
import { HOME } from '@/constants/routes';
import { BUSINESS_NAME, buildWhatsAppLink, generalInquiryMessage } from '@/constants/business';
import PropType from 'prop-types';
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import UserNav from '@/views/account/components/UserAvatar';
import logo from '@/images/logo.svg';
import FiltersToggle from './FiltersToggle';
import SearchBar from './SearchBar';

const Navigation = (props) => {
  const { isAuthenticating, user } = props;
  const { pathname } = useLocation();

  const onClickLink = (e) => {
    if (isAuthenticating) e.preventDefault();
  };

  return (
    <nav className="mobile-navigation">
      <div className="mobile-navigation-main">
        <div className="mobile-navigation-logo">
          <Link onClick={onClickLink} to={HOME}>
            <img src={logo} alt={BUSINESS_NAME} style={{ height: '32px', display: 'block' }} />
          </Link>
        </div>

        <a
          className="button button-small"
          href={buildWhatsAppLink(generalInquiryMessage())}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
        >
          <WhatsAppOutlined />
          WhatsApp
        </a>

        {user && (
          <ul className="mobile-navigation-menu">
            <li className="mobile-navigation-item">
              <UserNav />
            </li>
          </ul>
        )}
      </div>
      <div className="mobile-navigation-sec">
        <SearchBar />
        <FiltersToggle>
          <button className="button-link button-small" type="button">
            <i className="fa fa-filter" />
          </button>
        </FiltersToggle>
      </div>
    </nav>
  );
};

Navigation.propTypes = {
  isAuthenticating: PropType.bool.isRequired,
  user: PropType.oneOfType([
    PropType.bool,
    PropType.object
  ]).isRequired
};

export default Navigation;
