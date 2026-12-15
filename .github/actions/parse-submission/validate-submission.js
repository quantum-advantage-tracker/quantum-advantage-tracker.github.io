// Reject submissions with malformed fields:
// - Numeric fields (numeric-fields.json) that parse-submission.js could not
//   convert to a number, e.g. "88 (72 data + 16 bridge qubits)".
// - Single-line fields (`type: input` in the issue-form template) containing
//   line breaks. The web form can't produce them, but an issue body edited
//   after creation (or opened via the API) can, and the parser then captures
//   everything up to the next `###` heading as the field value.
//
// Usage: node validate-submission.js <issue-form-template.yml>
// Reads the post-processed submission JSON from $SUBMISSION and prints one
// error per line (nothing when the submission is valid).

import fs from 'node:fs';
import numericFields from './numeric-fields.json' with { type: 'json' };

const templatePath = process.argv[2];
const submission = JSON.parse(process.env.SUBMISSION);

const template = fs.readFileSync(templatePath, 'utf8');
const singleLineFields = [...template.matchAll(/-\s+type:\s*input\s*\n\s+id:\s*(\S+)/g)].map(
  (match) => match[1],
);

const numericErrors = numericFields
  .filter((field) => typeof submission[field] === 'string')
  .map(
    (field) =>
      `\`${field}\` must be a plain number, but got \`${submission[field].replace(/\s+/g, ' ').trim()}\`. Remove units and comments from it in the issue body (move details to "Notes" or "Method proof").`,
  );

const lineBreakErrors = singleLineFields
  .filter((field) => typeof submission[field] === 'string' && /[\r\n]/.test(submission[field]))
  .map(
    (field) =>
      `\`${field}\` is a single-line field but contains line breaks. Shorten it to one line in the issue body (move longer details to "Method proof").`,
  );

process.stdout.write([...numericErrors, ...lineBreakErrors].join('\n'));
