/**
 * In-memory mock authentication service.
 * All session state stays local in memory with no network requests.
 */

import { createApiError, delay } from './serviceUtils.js';

const SIMULATED_DELAY_MS = 80;

const DEFAULT_USER = {
  id: 99,
  username: 'laik',
  role: 'USER',
  bio: 'Building Threadbase with PostgreSQL, Node.js, and React.',
};

let currentUser = { ...DEFAULT_USER };

function cloneUser(user) {
  return user ? { ...user } : null;
}

export async function getCurrentSession() {
  await delay(50);
  return {
    data: {
      user: cloneUser(currentUser),
    },
  };
}

export async function loginMock({ username = '' } = {}) {
  await delay(SIMULATED_DELAY_MS);
  const cleanUsername = typeof username === 'string' ? username.trim() : '';

  if (cleanUsername.length < 2 || cleanUsername.length > 30) {
    throw createApiError('VALIDATION_ERROR', 'Invalid username', 400, [
      { field: 'username', message: 'Username must be between 2 and 30 characters' },
    ]);
  }

  const matchesDefault = cleanUsername.toLowerCase() === DEFAULT_USER.username.toLowerCase();
  currentUser = {
    id: DEFAULT_USER.id,
    username: cleanUsername,
    role: DEFAULT_USER.role,
    bio: matchesDefault ? DEFAULT_USER.bio : 'Threadbase member.',
  };

  return {
    data: {
      user: cloneUser(currentUser),
    },
  };
}

export async function logoutMock() {
  await delay(50);
  currentUser = null;
}

export async function updateProfileMock({ username, bio } = {}) {
  await delay(SIMULATED_DELAY_MS);
  if (!currentUser) {
    throw createApiError('UNAUTHORIZED', 'You must be signed in to update your profile', 401);
  }

  const details = [];
  let nextUsername = currentUser.username;
  let nextBio = currentUser.bio;

  if (username !== undefined) {
    const cleanUsername = typeof username === 'string' ? username.trim() : '';
    if (cleanUsername.length < 2 || cleanUsername.length > 30) {
      details.push({
        field: 'username',
        message: 'Username must be between 2 and 30 characters',
      });
    } else {
      nextUsername = cleanUsername;
    }
  }

  if (bio !== undefined) {
    const cleanBio = typeof bio === 'string' ? bio.trim() : '';
    if (cleanBio.length > 240) {
      details.push({
        field: 'bio',
        message: 'Bio must be 240 characters or fewer',
      });
    } else {
      nextBio = cleanBio;
    }
  }

  if (details.length > 0) {
    throw createApiError('VALIDATION_ERROR', 'Invalid profile update', 400, details);
  }

  currentUser = {
    ...currentUser,
    username: nextUsername,
    bio: nextBio,
  };

  return {
    data: {
      user: cloneUser(currentUser),
    },
  };
}
