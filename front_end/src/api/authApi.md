# `authApi.js` implementation

Connect the authentication modal and session state to the backend.

## Operations

- Sign up with username, email, password, and recovery answer.
- Sign in with username and password.
- Load the current session on application startup.
- Sign out and invalidate the session.
- Optionally refresh an expired session.

## Integration points

- Replace the submit placeholder in `useauthen.js`.
- Let `App.jsx` load the current user during startup.
- Clear user state after unauthorized responses.
- Return field-level validation errors for the auth form.
- Never store passwords in localStorage.
