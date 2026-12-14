import * as authService from '../services/auth.service.js';
import { sendResponse } from '../utils/apiResponse.js';

const ACCESS_MAX_AGE = 15 * 60 * 1000;
const REFRESH_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

const setAuthCookies = (res, accessToken, refreshToken) => {
  res.cookie('accessToken', accessToken, authService.getCookieOptions(ACCESS_MAX_AGE));
  res.cookie('refreshToken', refreshToken, authService.getCookieOptions(REFRESH_MAX_AGE));
};

export const register = async (req, res, next) => {
  try {
    const { user, accessToken, refreshToken } = await authService.registerUser(req.body);
    setAuthCookies(res, accessToken, refreshToken);
    return sendResponse(res, {
      statusCode: 201,
      message: 'Account registered successfully',
      data: { user },
    });
  } catch (error) {
    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { user, accessToken, refreshToken } = await authService.loginUser(req.body);
    setAuthCookies(res, accessToken, refreshToken);
    return sendResponse(res, {
      statusCode: 200,
      message: 'Logged in successfully',
      data: { user },
    });
  } catch (error) {
    return next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const { user, accessToken, refreshToken } = await authService.refreshUserSession(req.cookies?.refreshToken);
    setAuthCookies(res, accessToken, refreshToken);
    return sendResponse(res, {
      statusCode: 200,
      message: 'Session refreshed',
      data: { user },
    });
  } catch (error) {
    return next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    await authService.logoutUser(req.user?._id);
    res.clearCookie('accessToken', { path: '/' });
    res.clearCookie('refreshToken', { path: '/' });
    return sendResponse(res, {
      statusCode: 200,
      message: 'Logged out successfully',
    });
  } catch (error) {
    return next(error);
  }
};
