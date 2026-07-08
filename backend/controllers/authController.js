import { registerUser, loginUser, getProfile, updateUsername, changePassword } from '../services/authService.js';

export async function register(req, res, next) {
  try {
    const { user, token } = await registerUser(req.body.username, req.body.password);
    res.status(201).json({
      message: 'Account created successfully',
      user: { id: user._id, username: user.username },
      token,
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { user, token } = await loginUser(req.body.username, req.body.password);
    res.json({
      message: 'Login successful',
      user: { id: user._id, username: user.username },
      token,
    });
  } catch (error) {
    next(error);
  }
}

export async function logout(_req, res) {
  res.json({ message: 'Logout successful' });
}

export async function getMyProfile(req, res, next) {
  try {
    const user = await getProfile(req.user._id);
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const user = await updateUsername(req.user._id, req.body.username);
    res.json({ message: 'Profile updated successfully', user });
  } catch (error) {
    next(error);
  }
}

export async function updatePassword(req, res, next) {
  try {
    await changePassword(req.user._id, req.body.currentPassword, req.body.newPassword);
    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    next(error);
  }
}
