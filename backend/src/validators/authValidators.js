const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_POLICY_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

const REGISTER_ALLOWED_FIELDS = new Set([
  'name',
  'email',
  'password',
  'confirmPassword',
]);

const LOGIN_ALLOWED_FIELDS = new Set(['email', 'password']);

function collectUnexpectedFieldErrors(body, allowedSet) {
  const errors = [];
  for (const key of Object.keys(body)) {
    if (!allowedSet.has(key)) {
      errors.push({
        field: key,
        message: `Field "${key}" is not allowed`,
      });
    }
  }
  return errors;
}

/**
 * Validates public user registration input and blocks role escalation or unexpected fields.
 */
export function validateRegister(req) {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
    ? req.body
    : {};
  const errors = collectUnexpectedFieldErrors(body, REGISTER_ALLOWED_FIELDS);

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const confirmPassword =
    typeof body.confirmPassword === 'string' ? body.confirmPassword : '';

  if (!name || name.length < 2 || name.length > 100) {
    errors.push({
      field: 'name',
      message: 'Full name must be between 2 and 100 characters',
    });
  }

  if (!email || !EMAIL_PATTERN.test(email)) {
    errors.push({
      field: 'email',
      message: 'Please provide a valid email address',
    });
  }

  if (!password || password.length < PASSWORD_MIN_LENGTH || !PASSWORD_POLICY_PATTERN.test(password)) {
    errors.push({
      field: 'password',
      message: 'Password must be at least 8 characters and include a letter and a number',
    });
  }

  if (!confirmPassword || confirmPassword !== password) {
    errors.push({
      field: 'confirmPassword',
      message: 'Passwords do not match',
    });
  }

  return {
    errors,
    validated: { name, email, password },
  };
}

/**
 * Validates login credentials and rejects unexpected request body fields.
 */
export function validateLogin(req) {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
    ? req.body
    : {};
  const errors = collectUnexpectedFieldErrors(body, LOGIN_ALLOWED_FIELDS);

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !EMAIL_PATTERN.test(email)) {
    errors.push({
      field: 'email',
      message: 'Please provide a valid email address',
    });
  }

  if (!password) {
    errors.push({
      field: 'password',
      message: 'Password is required',
    });
  }

  return {
    errors,
    validated: { email, password },
  };
}
