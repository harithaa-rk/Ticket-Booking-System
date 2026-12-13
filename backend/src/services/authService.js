import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { signAuthToken } from '../utils/jwt.js';

const BCRYPT_SALT_ROUNDS = 10;
const INVALID_CREDENTIALS_MESSAGE = 'Invalid email or password';

/**
 * Strips sensitive fields and normalizes a User document for safe client delivery.
 */
export function formatSafeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

/**
 * Registers a standard user account with bcrypt-hashed password and issues a JWT.
 * Public registration always enforces role = "user".
 */
export async function registerUser({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail }).lean();
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  let createdUser;
  try {
    createdUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: passwordHash,
      role: 'user',
    });
  } catch (error) {
    if (error?.code === 11000) {
      throw new ApiError(409, 'An account with this email already exists');
    }
    throw error;
  }

  const token = signAuthToken({
    userId: createdUser._id.toString(),
    role: createdUser.role,
  });

  return {
    user: formatSafeUser(createdUser),
    token,
  };
}

/**
 * Authenticates an existing user with email and password and issues a signed JWT.
 * Uses an identical generic error message for unknown emails and wrong passwords.
 */
export async function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user) {
    throw new ApiError(401, INVALID_CREDENTIALS_MESSAGE);
  }

  const passwordMatches = await bcrypt.compare(password, user.password);
  if (!passwordMatches) {
    throw new ApiError(401, INVALID_CREDENTIALS_MESSAGE);
  }

  const token = signAuthToken({
    userId: user._id.toString(),
    role: user.role,
  });

  return {
    user: formatSafeUser(user),
    token,
  };
}
