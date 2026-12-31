# Security Policy

## Supported version

The latest release on the `main` branch is supported.

## Reporting a vulnerability

Please do not open a public issue for a security problem. Use GitHub private vulnerability reporting for this repository if it is available, or contact the maintainer through the website linked on the maintainer profile.

Include what you found, steps to reproduce it, and the possible impact. Please do not include real student data, API keys, passwords, or private documents in a report.

## Student data

The offline toolkit stores study data in the browser. Optional AI feedback and cloud backup send data only when the person running the app configures those services and the student chooses to use them.

## A student's own AI key

Students can add their own OpenRouter key in the Writing Lab. The rules, kept in `src/lib/studentKey.ts`:

- The key stays in one variable in the open tab. It is never written to browser storage, a cookie, the address bar, the console, a server of ours or cloud backup.
- It is sent only to `https://openrouter.ai`. The live demo also carries a content security policy that blocks connections anywhere else.
- It is forgotten on reload, on leaving the page, on **Remove key**, and after 30 minutes without use.
- During sign-in, one-time check values and the essay wait in `sessionStorage` until the student comes back. The key never does.

Please report anything that breaks one of these rules privately, as described above.
