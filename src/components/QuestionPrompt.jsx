import React from 'react';
import { Typography } from 'antd';
import { useLanguage } from '../contexts/LanguageContext';
import { caseQuestionDivider } from '../utils/questionText';

function CaseStudy({ content }) {
  const { t } = useLanguage();
  const [title, ...sections] = content.split('\n\n## ');
  return (
    <details className="question-case">
      <summary>{t('Case study: {title}', { title: title.slice('Case study: '.length) })}</summary>
      <div className="question-case-body">
        {sections.map((section, index) => {
          const [heading, ...blocks] = section.split('\n\n');
          return (
            <section key={index}>
              <h3>{heading}</h3>
              {blocks.map((block, i) =>
                block.startsWith('- ') ? (
                  <ul key={i}>
                    {block.split('\n').map((line, n) => (
                      <li key={n}>{line.slice(2)}</li>
                    ))}
                  </ul>
                ) : (
                  <p key={i}>{block}</p>
                )
              )}
            </section>
          );
        })}
      </div>
    </details>
  );
}

export default function QuestionPrompt({ text }) {
  const boundary = text.startsWith('Case study: ') ? text.indexOf(caseQuestionDivider) : -1;
  const prompt = boundary < 0 ? text : text.slice(boundary + caseQuestionDivider.length);
  const blocks = prompt.split(/\r?\n\s*\n/);
  const ask = blocks.findLastIndex((block) => block.includes('?'));
  const multiline = ask >= 0 && blocks.length > 1;
  return (
    <>
      {boundary >= 0 && <CaseStudy key={text} content={text.slice(0, boundary)} />}
      <div className="question-title">
        {multiline && ask > 0 && (
          <div className="question-setup-text">
            {blocks.slice(0, ask).map((block, i) => (
              <p key={i}>{block}</p>
            ))}
          </div>
        )}
        <Typography.Title level={2} className="question-heading">
          {multiline ? blocks[ask] : prompt}
        </Typography.Title>
        {multiline &&
          blocks.slice(ask + 1).map((block, i) => (
            <p className="question-instruction" key={i}>
              {block}
            </p>
          ))}
      </div>
    </>
  );
}
