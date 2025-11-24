module.exports = {
  extends: ['@commitlint/config-conventional'],
  parserPreset: {
    parserOpts: {
      issuePrefixes: ['OD-'],
    },
  },
  rules: {
    'references-empty': [1, 'never'],
    'subject-case': [0],
    'type-enum': [
      2,
      'always',
      ['build', 'chore', 'ci', 'docs', 'feat', 'fix', 'perf', 'refactor', 'revert', 'style', 'test', 'imp'],
    ],
    'header-max-length': [0, 'always', 100],
  },
};
