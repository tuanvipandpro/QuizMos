import React from 'react';
import { DownOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { useLanguage } from '../contexts/LanguageContext';
import { AB_100_ASSOCIATE_CERTIFICATIONS } from '../data/certificationProfiles.js';
import './Ab100Prerequisite.css';

export default function Ab100Prerequisite() {
  const { t } = useLanguage();

  return (
    <section className="ab100-prerequisite" aria-labelledby="ab100-prerequisite-title">
      <div className="ab100-prerequisite-intro">
        <span className="ab100-prerequisite-icon" aria-hidden="true">
          <SafetyCertificateOutlined />
        </span>
        <div>
          <h2 id="ab100-prerequisite-title">{t('AB-100 certification prerequisite')}</h2>
          <p>
            {t(
              'To earn the Expert certification, pass AB-100 and earn at least one of these Associate certifications.'
            )}
          </p>
        </div>
      </div>
      <details className="ab100-prerequisite-options">
        <summary>
          <span>{t('Eligible Associate certifications')}</span>
          <span className="ab100-prerequisite-count">{AB_100_ASSOCIATE_CERTIFICATIONS.length}</span>
          <DownOutlined className="ab100-prerequisite-arrow" aria-hidden="true" />
        </summary>
        <ul role="list">
          {AB_100_ASSOCIATE_CERTIFICATIONS.map((certification) => {
            const [code, ...name] = certification.split(' — ');
            return (
              <li key={code}>
                <span className="ab100-prerequisite-code">{code}</span>
                <span>{name.join(' — ')}</span>
              </li>
            );
          })}
        </ul>
      </details>
    </section>
  );
}
