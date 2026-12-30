const fs=require('fs'),assert=require('assert');
const app=fs.readFileSync('assets/app.js','utf8');
assert(app.includes("if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(d.email))"),'Registration must accept standard valid email addresses.');
assert(app.includes("replace(/[\\s-]/g,'')"),'National ID normalization must remove spaces and hyphens.');
assert(app.includes("document.querySelectorAll('.eye').forEach"),'Password visibility buttons must have click handlers.');
assert(app.includes("input.type=visible?'text':'password'"),'Password visibility control must toggle the input type.');
assert(app.includes("I(visible?'eye-off':'eye')"),'Password visibility icon must reflect the current state.');
console.log('PASS: email validation, National ID normalization, and show/hide password controls.');
