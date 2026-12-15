// Shared with validate-submission.js, which rejects values left as strings here.
import numericFields from './numeric-fields.json' with { type: 'json' };

const inputJsonString = process.argv[2];
const data = JSON.parse(inputJsonString);

delete data.problemQubits;
delete data.problemGates;
delete data.problemHilbertSpaceSize;
delete data.problemFiles;
delete data.problemCategory;
delete data.problemDescription;

if (Array.isArray(data.circuit)) {
  data.circuit = data.circuit[0];
}

if (Array.isArray(data.hamiltonian)) {
  data.hamiltonian = data.hamiltonian[0];
}

delete data.methodProof;

for (const key of numericFields) {
  if (!(key in data)) continue;

  const originalValue = data[key];
  const parsedNumber = Number(originalValue);
  // Leave non-numeric values as raw strings so validate-submission.js can
  // flag them instead of silently dropping the field.
  if (!Number.isFinite(parsedNumber)) continue;

  data[key] = originalValue.toLowerCase().includes('e')
    ? 'EXPONENTIAL_MARKER_' + parsedNumber.toExponential()
    : parsedNumber;
}

const output = JSON.stringify({
  createdAt: process.env.ISSUE_CREATED_AT,
  url: process.env.ISSUE_URL,
  ...data,
}).replace(/"EXPONENTIAL_MARKER_(.*?)"/g, '$1');

console.log(output);
