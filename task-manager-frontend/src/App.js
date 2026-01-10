import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import InfoIcon from '@mui/icons-material/Info';
import MenuIcon from '@mui/icons-material/Menu';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Container,
  Drawer,
  Fade,
  FormControlLabel,
  Grid,
  IconButton,
  Input,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Switch,
  TextField,
  Tooltip,
  Typography,
  createTheme,
  useMediaQuery,
} from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import axios from 'axios';
import format from 'date-fns/format';
import isBefore from 'date-fns/isBefore';
import parseISO from 'date-fns/parseISO';
import { saveAs } from 'file-saver';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';
import { useHotkeys } from 'react-hotkeys-hook';
import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import './App.css';

// API URLs from environment variables
const TASK_API_URL = process.env.REACT_APP_TASK_AND_FOLDER_API_URL;
const USER_API_URL = process.env.REACT_APP_USER_AUTH_API_URL;

// Dynamic theme based on dark mode
const getTheme = (darkMode) =>
  createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: { main: '#64b5f6' },
      secondary: { main: '#ff8a65' },
      background: {
        default: darkMode ? '#1c2526' : '#ffffff',
        paper: darkMode ? '#2c2c2c' : '#f5f5f5',
      },
      text: {
        primary: darkMode ? '#ffffff' : '#212121',
        secondary: darkMode ? '#b0bec5' : '#757575',
      },
      error: { main: '#ef5350' },
      success: { main: '#4caf50' },
    },
    typography: {
      fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
      h4: { fontWeight: 700 },
      h6: { fontWeight: 600 },
      subtitle1: { fontWeight: 500 },
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            transition: 'box-shadow 0.2s',
            '&:hover': {
              boxShadow: darkMode ? '0 4px 10px rgba(100, 181, 246, 0.3)' : '0 4px 10px rgba(0, 0, 0, 0.2)',
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            background: darkMode ? 'linear-gradient(145deg, #2c2c2c, #3a3a3a)' : 'linear-gradient(145deg, #f5f5f5, #ffffff)',
            boxShadow: darkMode ? '0 8px 24px rgba(0, 0, 0, 0.4)' : '0 8px 24px rgba(0, 0, 0, 0.1)',
            transition: 'box-shadow 0.3s',
            '&:hover': {
              boxShadow: darkMode ? '0 12px 32px rgba(100, 181, 246, 0.2)' : '0 12px 32px rgba(0, 0, 0, 0.15)',
            },
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 8,
              '&:hover fieldset': {
                borderColor: '#64b5f6',
              },
              '&.Mui-focused fieldset': {
                borderColor: '#64b5f6',
                boxShadow: '0 0 8px rgba(100, 181, 246, 0.5)',
              },
            },
          },
        },
      },
      MuiSwitch: {
        styleOverrides: {
          root: {
            '& .MuiSwitch-thumb': {
              backgroundColor: darkMode ? '#64b5f6' : '#757575',
            },
            '& .MuiSwitch-track': {
              backgroundColor: darkMode ? 'rgba(100, 181, 246, 0.3)' : 'rgba(0, 0, 0, 0.2)',
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            transition: 'all 0.3s ease',
          },
        },
      },
    },
  });

// Main App component
function App() {
  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)');
  const [darkMode, setDarkMode] = useState(prefersDarkMode);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      try {
        const payload = JSON.parse(atob(storedToken.split('.')[1]));
        const exp = payload.exp * 1000;
        if (exp < Date.now()) {
          localStorage.removeItem('token');
          localStorage.removeItem('username');
          console.log('Removed expired token and username');
        }
      } catch (e) {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        console.log('Removed invalid token and username:', e);
      }
    }
  }, []);

  // Apply dark mode to entire page
  useEffect(() => {
    document.body.style.backgroundColor = darkMode ? '#1c2526' : '#ffffff';
    document.body.style.color = darkMode ? '#ffffff' : '#212121';
    document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
  }, [darkMode]);

  return (
    <ThemeProvider theme={getTheme(darkMode)}>
      <Router>
        <Container maxWidth="lg" sx={{ py: 4, minHeight: '100vh' }}>
          <Typography
            variant="h4"
            align="center"
            sx={{
              mb: 4,
              background: 'linear-gradient(90deg, #64b5f6, #ff8a65)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontWeight: 700,
            }}
          >
            Task Manager
          </Typography>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/dashboard" element={<Dashboard darkMode={darkMode} setDarkMode={setDarkMode} />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </Container>
      </Router>
    </ThemeProvider>
  );
}

// Login component
function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [error, setError] = useState('');
  const loginButtonRef = useRef(null);

  const handleLogin = async () => {
    if (!username.trim()) {
      setError('Username is required');
      return;
    }
    if (!password.trim()) {
      setError('Password is required');
      return;
    }
    try {
      const response = await axios.post(`${USER_API_URL}/api/users/login`, { 
        username,
        password,
      }, {
        headers: { 'Content-Type': 'application/json' },
      });
      const newToken = response.data;
      if (!newToken) throw new Error('No token received');
      localStorage.setItem('token', newToken);
      localStorage.setItem('username', username);
      setToken(newToken);
      setError('');
      window.location.href = '/dashboard';
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.response?.data || 'Login failed. Check username/password or server.';
      setError(errorMsg);
      console.error('Login error:', error.response ? error.response.data : error.message);
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      setUsername('');
      setPassword('');
    }
  };

  useEffect(() => {
    const handleKeyPress = (event) => {
      if (event.key === 'Enter' || event.keyCode === 13) {
        event.preventDefault();
        loginButtonRef.current?.click();
      }
      if (event.key === 'Escape' || event.keyCode === 27) {
        setUsername('');
        setPassword('');
        setError('');
      }
    };
    document.getElementById('loginForm')?.addEventListener('keypress', handleKeyPress);
    return () => document.getElementById('loginForm')?.removeEventListener('keypress', handleKeyPress);
  }, []);

  if (token) return <Dashboard />;

  return (
    <Fade in={true} timeout={600}>
      <Card sx={{ maxWidth: 400, mx: 'auto', p: 2 }}>
        <CardContent>
          <Box display="flex" justifyContent="center" mb={2}>
            <Avatar sx={{ bgcolor: 'primary.main', width: 60, height: 60 }}>
              <AccountCircleIcon fontSize="large" />
            </Avatar>
          </Box>
          <Typography variant="h5" align="center" gutterBottom>Login</Typography>
          <form id="loginForm">
            <TextField
              label="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              fullWidth
              sx={{ mb: 2 }}
              variant="outlined"
              autoFocus
            />
            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
              sx={{ mb: 2 }}
              variant="outlined"
              autoFocus={username.trim() !== ''} // Focus password if username is filled
            />
            {error && (
              <Typography color="error" align="center" sx={{ mb: 2 }}>
                {typeof error === 'string' ? error : error.message || 'An error occurred'}
              </Typography>
            )}
            <Button
              variant="contained"
              onClick={handleLogin}
              fullWidth
              sx={{ mb: 2, background: 'linear-gradient(45deg, #64b5f6, #1976d2)' }}
              ref={loginButtonRef}
            >
              Login
            </Button>
          </form>
          <Box display="flex" justifyContent="space-between">
            <Button component="a" href="/forgot-password" variant="text" color="secondary">
              Forgot Password?
            </Button>
            <Button component="a" href="/register" variant="text" color="secondary">
              Register
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Fade>
  );
}

// Register component
function Register() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const registerButtonRef = useRef(null);

  const handleRegister = useCallback(async () => {
    if (!username.trim()) {
      setError('Username is required');
      return;
    }
    if (!email.match(/^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$/)) {
      setError('Invalid email format');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    try {
      await axios.post(`${USER_API_URL}/api/users/register`, {
        username,
        password,
        email,
      }, {
        headers: { 'Content-Type': 'application/json' },
      });
      setSuccess('Registration successful! Redirecting to login...');
      setError('');
      setUsername('');
      setPassword('');
      setEmail('');
      setTimeout(() => {
        window.location.href = '/';
      }, 2000);
    } catch (error) {
      setError(error.response?.data || 'Registration failed. Username or email may already exist.');
      setSuccess('');
      console.error('Registration error:', error.response ? error.response.data : error.message);
    }
  }, [username, email, password, setError, setSuccess, setUsername, setPassword, setEmail]);

  useEffect(() => {
    const handleKeyPress = (event) => {
      if (event.key === 'Enter' || event.keyCode === 13) {
        event.preventDefault();
        registerButtonRef.current?.click();
      }
      if (event.key === 'Escape' || event.keyCode === 27) {
        setUsername('');
        setPassword('');
        setEmail('');
        setError('');
        setSuccess('');
      }
    };
    document.getElementById('registerForm')?.addEventListener('keypress', handleKeyPress);
    return () => document.getElementById('registerForm')?.removeEventListener('keypress', handleKeyPress);
  }, [handleRegister]);

  return (
    <Fade in={true} timeout={600}>
      <Card sx={{ maxWidth: 400, mx: 'auto', p: 2 }}>
        <CardContent>
          <Box display="flex" justifyContent="center" mb={2}>
            <Avatar sx={{ bgcolor: 'secondary.main', width: 60, height: 60 }}>
              <AddIcon fontSize="large" />
            </Avatar>
          </Box>
          <Typography variant="h5" align="center" gutterBottom>Register</Typography>
          <form id="registerForm">
            <TextField
              label="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              fullWidth
              sx={{ mb: 2 }}
              variant="outlined"
              autoFocus
            />
            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              fullWidth
              sx={{ mb: 2 }}
              variant="outlined"
            />
            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
              sx={{ mb: 2 }}
              variant="outlined"
            />
            {error && (
              <Typography color="error" align="center" sx={{ mb: 2 }}>
                {error}
              </Typography>
            )}
            {success && (
              <Typography color="success.main" align="center" sx={{ mb: 2 }}>
                {success}
              </Typography>
            )}
            <Button
              variant="contained"
              onClick={handleRegister}
              fullWidth
              sx={{ mb: 2, background: 'linear-gradient(45deg, #ff8a65, #f4511e)' }}
              ref={registerButtonRef}
            >
              Register
            </Button>
          </form>
          <Button component="a" href="/" variant="text" color="secondary" fullWidth>
            Back to Login
          </Button>
        </CardContent>
      </Card>
    </Fade>
  );
}

// Forgot Password component
function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState(1); // 1: Send code, 2: Verify and reset
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSendCode = useCallback(async () => {
    if (!email.match(/^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$/)) {
      setError('Invalid email format');
      return;
    }
    try {
      await axios.post(`${USER_API_URL}/api/users/forgot-password/send-code`, { email }, {
        headers: { 'Content-Type': 'application/json' },
      });
      setSuccess('Reset code sent to your email. Check your inbox.');
      setError('');
      setStep(2);
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to send reset code. Please try again.';
      setError(errorMsg);
      setSuccess('');
      console.error('Send code error:', error.response?.data);
    }
  }, [email, setError, setSuccess, setStep]);

  const handleVerifyAndReset = useCallback(async () => {
    if (code.length !== 6) {
      setError('Code must be 6 digits');
      return;
    }
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    try {
      await axios.post(`${USER_API_URL}/api/users/forgot-password/verify-and-reset`, {
        email,
        code,
        newPassword,
      }, {
        headers: { 'Content-Type': 'application/json' },
      });
      setSuccess('Password reset successful. Redirecting to login...');
      setError('');
      setTimeout(() => {
        window.location.href = '/';
      }, 2000);
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Invalid or expired code. Please try again.';
      setError(errorMsg);
      setSuccess('');
      console.error('Verify and reset error:', error.response ? error.response.data : error.message);
    }
  }, [email, code, newPassword, setError, setSuccess]);

  useEffect(() => {
    const handleKeyPress = (event) => {
      if (event.key === 'Enter' || event.keyCode === 13) {
        event.preventDefault();
        if (step === 1) {
          handleSendCode();
        } else {
          handleVerifyAndReset();
        }
      }
      if (event.key === 'Escape' || event.keyCode === 27) {
        setEmail('');
        setCode('');
        setNewPassword('');
        setError('');
        setSuccess('');
      }
    };
    document.getElementById('forgotPasswordForm')?.addEventListener('keypress', handleKeyPress);
    return () => document.getElementById('forgotPasswordForm')?.removeEventListener('keypress', handleKeyPress);
  }, [step, email, code, newPassword, handleSendCode, handleVerifyAndReset]);

  return (
    <Fade in={true} timeout={600}>
      <Card sx={{ maxWidth: 400, mx: 'auto', p: 2 }}>
        <CardContent>
          <Box display="flex" justifyContent="center" mb={2}>
            <Avatar sx={{ bgcolor: 'error.main', width: 60, height: 60 }}>
              <InfoIcon fontSize="large" />
            </Avatar>
          </Box>
          <Typography variant="h5" align="center" gutterBottom>Forgot Password</Typography>
          <form id="forgotPasswordForm">
            {step === 1 ? (
              <>
                <TextField
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  fullWidth
                  sx={{ mb: 2 }}
                  variant="outlined"
                  autoFocus
                />
                <Button
                  variant="contained"
                  onClick={handleSendCode}
                  fullWidth
                  sx={{ mb: 2, background: 'linear-gradient(45deg, #ef5350, #d32f2f)' }}
                >
                  Send Reset Code
                </Button>
              </>
            ) : (
              <>
                <TextField
                  label="Reset Code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  fullWidth
                  sx={{ mb: 2 }}
                  variant="outlined"
                  autoFocus
                />
                <TextField
                  label="New Password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  fullWidth
                  sx={{ mb: 2 }}
                  variant="outlined"
                />
                <Button
                  variant="contained"
                  onClick={handleVerifyAndReset}
                  fullWidth
                  sx={{ mb: 2, background: 'linear-gradient(45deg, #64b5f6, #1976d2)' }}
                >
                  Verify Code and Reset
                </Button>
              </>
            )}
            {error && (
              <Typography color="error" align="center" sx={{ mb: 2 }}>
                {error}
              </Typography>
            )}
            {success && (
              <Typography color="success.main" align="center" sx={{ mb: 2 }}>
                {success}
              </Typography>
            )}
          </form>
          <Button component="a" href="/" variant="text" color="secondary" fullWidth>
            Back to Login
          </Button>
        </CardContent>
      </Card>
    </Fade>
  );
}

// Profile component
function Profile() {
  const [username, setUsername] = useState(localStorage.getItem('username') || '');
  const [email, setEmail] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [showEditUsernamePanel, setShowEditUsernamePanel] = useState(false);
  const [showChangePasswordPanel, setShowChangePasswordPanel] = useState(false);
  const [userId, setUserId] = useState(null);
  const token = localStorage.getItem('token');
  const headers = useMemo(() => ({
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  }), [token]);

  useEffect(() => {
    if (!token) {
      window.location.href = '/';
      return;
    }
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      setUserId(payload.sub);
    } catch (e) {
      console.error('Error parsing token:', e);
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      window.location.href = '/';
    }
  }, [token]);

  useEffect(() => {
    if (!token || !userId) return;
    axios.get(`${USER_API_URL}/api/users/${userId}`, { headers })
      .then(response => {
        setEmail(response.data.email || 'N/A');
        setUsername(response.data.username || localStorage.getItem('username') || 'N/A');
      })
      .catch(error => {
        setProfileError(
          error.response?.status === 400 ? 'Invalid request. Please try again.' :
          error.response?.status === 403 ? 'Access denied. Please log in again.' :
          error.response?.status === 500 ? 'Server error. Please try again later.' :
          error.response?.data || 'Failed to fetch user data. Please try again.'
        );
        console.error('Error fetching user data:', error.response ? error.response.data : error.message);
      });
  }, [token, userId, headers]);

  const handleUpdateUsername = async () => {
    if (!newUsername.trim()) {
      setProfileError('Username cannot be empty');
      return;
    }
    try {
      await axios.put(`${USER_API_URL}/api/users/${userId}/username`, JSON.stringify(newUsername), { headers });
      localStorage.setItem('username', newUsername);
      setUsername(newUsername);
      setProfileSuccess('Username updated successfully!');
      setProfileError('');
      setNewUsername('');
      setTimeout(() => setShowEditUsernamePanel(false), 2000);
    } catch (error) {
      setProfileError(
        error.response?.status === 400 ? 'Invalid username format. Please check your input.' :
        error.response?.status === 403 ? 'Access denied. Please log in again.' :
        error.response?.status === 500 ? 'Server error. Please try again later.' :
        error.response?.data || 'Failed to update username. Please try again.'
      );
      setProfileSuccess('');
      console.error('Username update error:', error.response ? error.response.data : error.message);
    }
  };

  const handleUpdatePassword = async () => {
    if (newPassword.length < 8) {
      setProfileError('Password must be at least 8 characters');
      return;
    }
    try {
      await axios.put(`${USER_API_URL}/api/users/${userId}/password`, JSON.stringify(newPassword), { headers });
      setProfileSuccess('Password updated successfully!');
      setProfileError('');
      setNewPassword('');
      setTimeout(() => setShowChangePasswordPanel(false), 2000);
    } catch (error) {
      setProfileError(
        error.response?.status === 400 ? 'Invalid password format. Please check your input.' :
        error.response?.status === 403 ? 'Access denied. Please log in again.' :
        error.response?.status === 500 ? 'Server error. Please try again later.' :
        error.response?.data || 'Failed to update password. Please try again.'
      );
      setProfileSuccess('');
      console.error('Password update error:', error.response ? error.response.data : error.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    window.location.href = '/';
  };

  return (
    <Fade in={true} timeout={600}>
      <Card sx={{ maxWidth: 500, mx: 'auto', p: 3 }}>
        <CardContent>
          <Box display="flex" justifyContent="center" mb={3}>
            <Avatar sx={{ bgcolor: 'primary.main', width: 80, height: 80, fontSize: 40 }}>
              {username.charAt(0).toUpperCase()}
            </Avatar>
          </Box>
          <Typography variant="h5" align="center" gutterBottom>Profile</Typography>
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle1"><strong>Username:</strong> {username}</Typography>
            <Button
              variant="text"
              color="secondary"
              onClick={() => {
                setShowEditUsernamePanel(true);
                setNewUsername(username);
              }}
              startIcon={<EditIcon />}
              sx={{ mt: 1 }}
            >
              Edit Username
            </Button>
          </Box>
          <Typography variant="subtitle1" sx={{ mb: 2 }}><strong>Email:</strong> {email}</Typography>
          {profileError && (
            <Typography color="error" align="center" sx={{ mb: 2 }}>
              {profileError}
            </Typography>
          )}
          {profileSuccess && (
            <Typography color="success.main" align="center" sx={{ mb: 2 }}>
              {profileSuccess}
            </Typography>
          )}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
            <Button
              variant="contained"
              color="primary"
              onClick={() => setShowChangePasswordPanel(true)}
              sx={{ background: 'linear-gradient(45deg, #64b5f6, #1976d2)' }}
            >
              Change Password
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              onClick={() => window.location.href = '/dashboard'}
            >
              Back to Dashboard
            </Button>
          </Box>
          <Button
            variant="outlined"
            color="error"
            onClick={handleLogout}
            fullWidth
            sx={{ mt: 2 }}
          >
            Logout
          </Button>
        </CardContent>

        <Fade in={showEditUsernamePanel}>
          <Card
            sx={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              boxShadow: 24,
              p: 3,
              borderRadius: 12,
              minWidth: 300,
              zIndex: 1100,
            }}
          >
            <CardContent>
              <Typography variant="h6" gutterBottom>Edit Username</Typography>
              <TextField
                label="New Username"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                fullWidth
                sx={{ mb: 2 }}
                variant="outlined"
                autoFocus
              />
              {profileError && (
                <Typography color="error" align="center" sx={{ mb: 2 }}>
                  {profileError}
                </Typography>
              )}
              {profileSuccess && (
                <Typography color="success.main" align="center" sx={{ mb: 2 }}>
                  {profileSuccess}
                </Typography>
              )}
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                <Button
                  variant="contained"
                  onClick={handleUpdateUsername}
                  sx={{ mr: 1, background: 'linear-gradient(45deg, #64b5f6, #1976d2)' }}
                >
                  Update
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => {
                    setShowEditUsernamePanel(false);
                    setNewUsername('');
                    setProfileError('');
                    setProfileSuccess('');
                  }}
                >
                  Cancel
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Fade>

        <Fade in={showChangePasswordPanel}>
          <Card
            sx={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              boxShadow: 24,
              p: 3,
              borderRadius: 12,
              minWidth: 300,
              zIndex: 1100,
            }}
          >
            <CardContent>
              <Typography variant="h6" gutterBottom>Change Password</Typography>
              <TextField
                label="New Password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                fullWidth
                sx={{ mb: 2 }}
                variant="outlined"
                autoFocus
              />
              {profileError && (
                <Typography color="error" align="center" sx={{ mb: 2 }}>
                  {profileError}
                </Typography>
              )}
              {profileSuccess && (
                <Typography color="success.main" align="center" sx={{ mb: 2 }}>
                  {profileSuccess}
                </Typography>
              )}
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                <Button
                  variant="contained"
                  onClick={handleUpdatePassword}
                  sx={{ mr: 1, background: 'linear-gradient(45deg, #64b5f6, #1976d2)' }}
                >
                  Update
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => {
                    setShowChangePasswordPanel(false);
                    setNewPassword('');
                    setProfileError('');
                    setProfileSuccess('');
                  }}
                >
                  Cancel
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Fade>
      </Card>
    </Fade>
  );
}

// Dashboard component
function Dashboard({ darkMode, setDarkMode }) {
  const [folders, setFolders] = useState([]);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({ title: '', description: '', status: 'TODO', priority: 'Medium', dueDate: null, subtasks: [], userId: null });
  const [newFolderName, setNewFolderName] = useState('');
  const [showTaskPanel, setShowTaskPanel] = useState(false);
  const [showFolderPanel, setShowFolderPanel] = useState(false);
  const [editFolder, setEditFolder] = useState(null);
  const [editTask, setEditTask] = useState(null);
  const [updatedFolderName, setUpdatedFolderName] = useState('');
  const [updatedTask, setUpdatedTask] = useState({ title: '', description: '', status: 'TODO', priority: 'Medium', dueDate: null, subtasks: [] });
  const [showTaskReport, setShowTaskReport] = useState(null);
  const [folderSearch, setFolderSearch] = useState('');
  const [taskSearch, setTaskSearch] = useState('');
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newSubtaskText, setNewSubtaskText] = useState('');
  const [updatedSubtaskText, setUpdatedSubtaskText] = useState('');
  const [username, setUsername] = useState(localStorage.getItem('username') || '');
  const [error, setError] = useState(null);
  const [addFolderError, setAddFolderError] = useState(null);
  const [addTaskError, setAddTaskError] = useState(null);
  const [editFolderError, setEditFolderError] = useState(null);
  const [editTaskError, setEditTaskError] = useState(null);
  const [userId, setUserId] = useState(null);
  const isMobile = useMediaQuery(theme => theme.breakpoints.down('sm'));
  const createFolderButtonRef = useRef(null);

  const token = localStorage.getItem('token');
  const headers = useMemo(() => ({
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  }), [token]);

  // Fetch user ID from token
  useEffect(() => {
    if (!token) {
      window.location.href = '/';
      return;
    }
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      setUserId(payload.sub);
      setUsername(payload.username || localStorage.getItem('username') || 'N/A');
    } catch (e) {
      console.error('Error parsing token:', e);
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      window.location.href = '/';
    }
  }, [token]);

  // Fetch folders
  useEffect(() => {
    if (!token) return;
    axios.get(`${TASK_API_URL}/api/folders`, { headers })
      .then(response => setFolders(response.data))
      .catch(error => {
        console.error('Error fetching folders:', error.response ? error.response.data : error.message);
        setError('Failed to fetch folders. Please try again.');
      });
  }, [token, headers]);

  // Fetch tasks for selected folder
  useEffect(() => {
    if (!token || !selectedFolder) return;
    axios.get(`${TASK_API_URL}/api/folders/${selectedFolder}/tasks`, { headers })
      .then(response => {
        setTasks(response.data.map(task => ({
          ...task,
          subtasks: task.subtasks || [],
          dueDate: task.dueDate ? new Date(task.dueDate) : null,
        })));
      })
      .catch(error => {
        console.error('Error fetching tasks:', error.response ? error.response.data : error.message);
        setError('Failed to fetch tasks. Please try again.');
      });
  }, [selectedFolder, token, headers]);

  // Check for past-due tasks
  useEffect(() => {
    const pastDue = tasks.some(task => task.dueDate && isBefore(new Date(task.dueDate), new Date()) && task.status === 'TODO');
    if (pastDue) setSnackbarOpen(true);
  }, [tasks]);

  // Handle Enter key for folder creation panel
  useEffect(() => {
    const handleKeyPress = (event) => {
      if (event.key === 'Enter' || event.keyCode === 13) {
        event.preventDefault();
        if (showFolderPanel) {
          createFolderButtonRef.current?.click();
        }
      }
    };
    document.addEventListener('keypress', handleKeyPress);
    return () => document.removeEventListener('keypress', handleKeyPress);
  }, [showFolderPanel]);

  // Hotkeys for quick actions
  useHotkeys('ctrl+f', () => setShowFolderPanel(true));
  useHotkeys('ctrl+t', () => setShowTaskPanel(true));
  useHotkeys('ctrl+p', () => window.location.href = '/profile');

  const filteredFolders = folders.filter(folder => folder.name.toLowerCase().includes(folderSearch.toLowerCase()));
  const filteredTasks = tasks.filter(task => task.title.toLowerCase().includes(taskSearch.toLowerCase()));

  const handleFolderSelect = (folderId) => {
    setSelectedFolder(folderId);
    if (isMobile) setDrawerOpen(false);
  };

  const handleInputChange = (e) => {
    setNewTask({ ...newTask, [e.target.name]: e.target.value, userId });
  };

  const handleUpdatedTaskChange = (e) => {
    setUpdatedTask({ ...updatedTask, [e.target.name]: e.target.value });
  };

  const handleAddSubtask = () => {
    if (newSubtaskText.trim()) {
      setNewTask({ ...newTask, subtasks: [...newTask.subtasks, { text: newSubtaskText, completed: false }], userId });
      setNewSubtaskText('');
    }
  };

  const handleAddUpdatedSubtask = async () => {
    if (updatedSubtaskText.trim()) {
      setUpdatedTask({ ...updatedTask, subtasks: [...(updatedTask.subtasks || []), { text: updatedSubtaskText, completed: false }] });
      setUpdatedSubtaskText('');
    }
  };

  const handleDeleteSubtask = (index) => {
    setNewTask({ ...newTask, subtasks: newTask.subtasks.filter((_, i) => i !== index), userId });
  };

  const handleDeleteUpdatedSubtask = async (index) => {
    if (!editTask) return;
    const newSubtasks = (updatedTask.subtasks || []).filter((_, i) => i !== index);
    try {
      await axios.delete(`${TASK_API_URL}/api/tasks/${editTask}/subtasks/${index}`, { headers });
      setUpdatedTask({ ...updatedTask, subtasks: newSubtasks });
    } catch (error) {
      console.error('Error deleting subtask:', error.response ? error.response.data : error.message);
      setError('Failed to delete subtask. Please try again.');
    }
  };

  const handleToggleSubtask = (index, isEdit = false) => {
    if (isEdit) {
      const newSubtasks = [...(updatedTask.subtasks || [])];
      newSubtasks[index].completed = !newSubtasks[index].completed;
      setUpdatedTask({ ...updatedTask, subtasks: newSubtasks });
    } else {
      const newSubtasks = [...newTask.subtasks];
      newSubtasks[index].completed = !newSubtasks[index].completed;
      setNewTask({ ...newTask, subtasks: newSubtasks, userId });
    }
  };

  const handleAddTask = async () => {
    setAddTaskError(null);
    if (!token) {
      setAddTaskError('Please log in to add a task');
      return;
    }
    if (!selectedFolder) {
      setAddTaskError('Please select a folder');
      return;
    }
    if (!newTask.title.trim()) {
      setAddTaskError('Task title is required');
      return;
    }

    const tempId = uuidv4();
    const newTaskWithTempId = { ...newTask, id: tempId, userId };
    setTasks([...tasks, newTaskWithTempId]); // Optimistic update

    try {
      await axios.post(`${TASK_API_URL}/api/folders/${selectedFolder}/tasks`, newTask, { headers });
      setNewTask({ title: '', description: '', status: 'TODO', priority: 'Medium', dueDate: null, subtasks: [], userId });
      setShowTaskPanel(false);

      // Fetch updated tasks
      const response = await axios.get(`${TASK_API_URL}/api/folders/${selectedFolder}/tasks`, { headers });
      setTasks(
        response.data.map((task) => ({
          ...task,
          subtasks: task.subtasks || [],
          dueDate: task.dueDate ? new Date(task.dueDate) : null,
        }))
      );
    } catch (error) {
      // Revert optimistic update
      setTasks(tasks.filter((task) => task.id !== tempId));
      const errorMessage = error.response?.data?.message || 'Failed to add task. Please try again.';
      setAddTaskError(errorMessage);
      console.error('Error adding task:', error.response ? error.response.data : error.message);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!token || !selectedFolder || !taskId) return;
    try {
      await axios.delete(`${TASK_API_URL}/api/folders/${selectedFolder}/tasks/${taskId}`, { headers });
      setTasks(tasks.filter(task => task.id !== taskId));
    } catch (error) {
      console.error('Error deleting task:', error.response ? error.response.data : error.message);
      setError('Failed to delete task. Please try again.');
    }
  };

  const handleMarkComplete = async (taskId) => {
    if (!token || !selectedFolder || !taskId) return;
    try {
      await axios.put(`${TASK_API_URL}/api/tasks/${taskId}/complete`, {}, { headers });
      const task = tasks.find(t => t.id === taskId);
      const newStatus = task.status === 'TODO' ? 'DONE' : 'TODO';
      setTasks(tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
    } catch (error) {
      console.error('Error marking task complete:', error.response ? error.response.data : error.message);
      setError('Failed to mark task complete. Please try again.');
    }
  };

  const handleAddFolder = async () => {
    setAddFolderError(null);
    if (!token) {
      setAddFolderError('Please log in to add a folder');
      return;
    }
    if (!newFolderName.trim()) {
      setAddFolderError('Folder name is required');
      return;
    }

    const tempId = uuidv4();
    const newFolderWithTempId = { id: tempId, name: newFolderName };
    setFolders([...folders, newFolderWithTempId]); // Optimistic update

    try {
      await axios.post(`${TASK_API_URL}/api/folders`, { name: newFolderName }, { headers });
      setNewFolderName('');
      setShowFolderPanel(false);

      // Fetch updated folders
      const response = await axios.get(`${TASK_API_URL}/api/folders`, { headers });
      setFolders(response.data); // Update with actual data
    } catch (error) {
      // Revert optimistic update on failure
      setFolders(folders.filter((folder) => folder.id !== tempId));
      const errorMessage = error.response?.data?.message || 'Failed to add folder. Please try again.';
      setAddFolderError(errorMessage);
      console.error('Error adding folder:', error.response ? error.response.data : error.message);
    }
  };

  const handleUpdateFolder = async () => {
    setEditFolderError(null);
    if (!token || !editFolder || !updatedFolderName.trim()) {
      setEditFolderError('Folder name is required');
      return;
    }
    try {
      await axios.put(`${TASK_API_URL}/api/folders/${editFolder}/name`, { name: updatedFolderName }, { headers });
      setFolders(folders.map(f => f.id === editFolder ? { ...f, name: updatedFolderName } : f));
      setEditFolder(null);
      setUpdatedFolderName('');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to update folder. Please try again.';
      setEditFolderError(errorMessage);
      console.error('Error updating folder:', error.response ? error.response.data : error.message);
    }
  };

  const handleUpdateTask = async () => {
    setEditTaskError(null);
    if (!token || !selectedFolder || !editTask || !updatedTask.title.trim()) {
      setEditTaskError('Task title is required');
      return;
    }
    try {
      if (updatedTask.title) {
        await axios.put(`${TASK_API_URL}/api/tasks/${editTask}/title`, { title: updatedTask.title }, { headers });
      }
      if (updatedTask.description) {
        await axios.put(`${TASK_API_URL}/api/tasks/${editTask}/description`, { description: updatedTask.description }, { headers });
      }
      if (updatedTask.status !== tasks.find(t => t.id === editTask)?.status) {
        await axios.put(`${TASK_API_URL}/api/tasks/${editTask}`, { status: updatedTask.status }, { headers });
      }
      if (updatedTask.priority) {
        await axios.put(`${TASK_API_URL}/api/tasks/${editTask}/priority`, { priority: updatedTask.priority }, { headers });
      }
      if (updatedTask.dueDate) {
        await axios.put(`${TASK_API_URL}/api/tasks/${editTask}/dueDate`, { dueDate: updatedTask.dueDate }, { headers });
      }
      if (updatedTask.subtasks) {
        await axios.put(`${TASK_API_URL}/api/tasks/${editTask}/subtasks`, updatedTask.subtasks, { headers });
      }
      setTasks(tasks.map(t => t.id === editTask ? { ...t, ...updatedTask, subtasks: updatedTask.subtasks || [], dueDate: updatedTask.dueDate ? new Date(updatedTask.dueDate) : null } : t));
      setEditTask(null);
      setUpdatedTask({ title: '', description: '', status: 'TODO', priority: 'Medium', dueDate: null, subtasks: [] });
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to update task. Please try again.';
      setEditTaskError(errorMessage);
      console.error('Error updating task:', error.response ? error.response.data : error.message);
    }
  };

  const handleDeleteFolder = async (folderId) => {
    if (!token || !folderId) return;
    try {
      await axios.delete(`${TASK_API_URL}/api/folders/${folderId}`, { headers });
      setFolders(folders.filter(folder => folder.id !== folderId));
      if (selectedFolder === folderId) {
        setSelectedFolder(null);
        setTasks([]);
      }
    } catch (error) {
      console.error('Error deleting folder:', error.response ? error.response.data : error.message);
      setError('Failed to delete folder. Please try again.');
    }
  };

  const handleShowTaskReport = async (taskId) => {
    if (!token || !taskId) return;
    try {
      const response = await axios.get(`${TASK_API_URL}/api/tasks/${taskId}/report`, { headers });
      const report = response.data;
      const parseDate = (date) => {
        if (!date) return 'N/A';
        if (typeof date === 'string') {
          return format(parseISO(date), 'dd/MM/yy, HH:mm:ss');
        }
        if (Array.isArray(date) && date.length >= 6) {
          const [year, month, day, hour, minute, second, nano = 0] = date;
          return format(new Date(year, month - 1, day, hour, minute, second, Math.floor(nano / 1000000)), 'dd/MM/yy, HH:mm:ss');
        }
        return 'N/A';
      };
      const startTime = parseDate(report.startDate);
      const endTime = parseDate(report.endDate);
      let totalTime = 'N/A';
      if (report.totalSeconds !== undefined && report.totalSeconds > 0) {
        const days = Math.floor(report.totalSeconds / (24 * 3600));
        const remainingSeconds = report.totalSeconds % (24 * 3600);
        const hours = Math.floor(remainingSeconds / 3600);
        const minutes = Math.floor((remainingSeconds % 3600) / 60);
        const seconds = remainingSeconds % 60;
        totalTime = days > 0
          ? `${days} day${days > 1 ? 's' : ''} ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
          : `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
      }
      setShowTaskReport({ id: taskId, startTime, endTime, totalTime });
    } catch (error) {
      console.error('Error fetching task report:', error.response ? error.response.data : error.message);
      setShowTaskReport({ id: taskId, startTime: 'N/A', endTime: 'N/A', totalTime: 'Task report not available' });
    }
  };

  const handleTaskDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(tasks);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    setTasks(items);
  };

  const handleFolderDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(folders);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    setFolders(items);
  };

  const handleToggleSubtaskInList = async (taskId, subIndex) => {
    const updatedTasks = tasks.map(t => {
      if (t.id === taskId) {
        const newSubtasks = [...(t.subtasks || [])];
        newSubtasks[subIndex].completed = !newSubtasks[subIndex].completed;
        return { ...t, subtasks: newSubtasks };
      }
      return t;
    });
    setTasks(updatedTasks);
    try {
      await axios.put(`${TASK_API_URL}/api/tasks/${taskId}/subtasks`, updatedTasks.find(t => t.id === taskId).subtasks, { headers });
    } catch (error) {
      console.error('Error updating subtask:', error.response ? error.response.data : error.message);
      setError('Failed to update subtask. Please try again.');
    }
  };

  const handleExportTasks = () => {
    const blob = new Blob([JSON.stringify(tasks)], { type: 'application/json' });
    saveAs(blob, 'tasks.json');
  };

  const handleImportTasks = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const importedTasks = JSON.parse(event.target.result);
          setTasks(importedTasks.map(task => ({
            ...task,
            subtasks: task.subtasks || [],
            dueDate: task.dueDate ? new Date(task.dueDate) : null,
            userId,
          })));
          for (const task of importedTasks) {
            await axios.post(`${TASK_API_URL}/api/folders/${selectedFolder}/tasks`, { ...task, userId }, { headers });
          }
        } catch (error) {
          console.error('Error importing tasks:', error.response ? error.response.data : error.message);
          setError('Failed to import tasks. Please try again.');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    window.location.href = '/';
  };
  
  const FoldersContent = (
    <Paper sx={{ p: 2, borderRadius: 12 }}>
      <Typography variant="h6" gutterBottom>Folders</Typography>
      <TextField
        label="Search Folders"
        value={folderSearch}
        onChange={(e) => setFolderSearch(e.target.value)}
        fullWidth
        size="small"
        sx={{ mb: 2 }}
        variant="outlined"
      />
      <Tooltip title="Add Folder (Ctrl+F)">
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => setShowFolderPanel(true)}
          fullWidth
          sx={{ mb: 2, background: 'linear-gradient(45deg, #64b5f6, #1976d2)' }}
        >
          Add Folder
        </Button>
      </Tooltip>
      <DragDropContext onDragEnd={handleFolderDragEnd}>
        <Droppable droppableId="folders">
          {(provided, snapshot) => (
            <List
              {...provided.droppableProps}
              ref={provided.innerRef}
              sx={{ bgcolor: snapshot.isDraggingOver ? 'rgba(100, 181, 246, 0.1)' : 'transparent' }}
            >
              {filteredFolders.length > 0 ? (
                filteredFolders.map((folder, index) => (
                  <Draggable key={folder.id} draggableId={folder.id.toString()} index={index}>
                    {(provided, snapshot) => (
                      <ListItem
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        selected={selectedFolder === folder.id}
                        onClick={() => handleFolderSelect(folder.id)}
                        sx={{
                          borderRadius: 8,
                          mb: 1,
                          bgcolor: selectedFolder === folder.id ? 'rgba(100, 181, 246, 0.2)' : snapshot.isDragging ? 'rgba(100, 181, 246, 0.3)' : 'transparent',
                          '&:hover': { bgcolor: 'rgba(100, 181, 246, 0.1)' },
                        }}
                      >
                        <Box display="flex" alignItems="center" width="100%">
                          <ListItemText primary={folder.name} />
                          <Tooltip title="Edit Folder">
                            <Button
                              variant="text"
                              color="primary"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditFolder(folder.id);
                                setUpdatedFolderName(folder.name);
                              }}
                              size="small"
                              sx={{ minWidth: 'auto', p: 0.5, mr: 1 }}
                            >
                              <EditIcon fontSize="small" />
                            </Button>
                          </Tooltip>
                          <Tooltip title="Delete Folder">
                            <Button
                              variant="text"
                              color="error"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteFolder(folder.id);
                              }}
                              size="small"
                              sx={{ minWidth: 'auto', p: 0.5 }}
                            >
                              <DeleteIcon fontSize="small" />
                            </Button>
                          </Tooltip>
                        </Box>
                      </ListItem>
                    )}
                  </Draggable>
                ))
              ) : (
                <Typography>No folders available</Typography>
              )}
              {provided.placeholder}
            </List>
          )}
        </Droppable>
      </DragDropContext>
    </Paper>
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3, alignItems: 'center' }}>
        <Typography
          variant="h6"
          sx={{
            background: 'linear-gradient(90deg, #64b5f6, #ff8a65)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Welcome, {username}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <FormControlLabel
            control={<Switch checked={darkMode} onChange={() => setDarkMode(!darkMode)} />}
            label={darkMode ? 'Dark Mode' : 'Light Mode'}
          />
          <Tooltip title="Profile">
            <Button
              variant="outlined"
              onClick={() => window.location.href = '/profile'}
              sx={{ borderColor: 'primary.main' }}
            >
              <AccountCircleIcon sx={{ mr: 1 }} /> Profile
            </Button>
          </Tooltip>
          <Button
            variant="outlined"
            onClick={handleLogout}
            color="error"
            sx={{ borderColor: 'error.main' }}
          >
            Logout
          </Button>
        </Box>
      </Box>
      <Grid container spacing={4}>
        {isMobile ? (
          <>
            <IconButton onClick={() => setDrawerOpen(true)} sx={{ mb: 2 }}>
              <MenuIcon />
            </IconButton>
            <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)}>
              <Box sx={{ width: 250, p: 2 }}>{FoldersContent}</Box>
            </Drawer>
          </>
        ) : (
          <Grid item xs={12} md={4}>
            {FoldersContent}
          </Grid>
        )}
        <Grid item xs={12} md={isMobile ? 12 : 8}>
          {selectedFolder ? (
            <Paper sx={{ p: 2, borderRadius: 12 }}>
              <Typography variant="h6" gutterBottom>
                Tasks in {folders.find(f => f.id === selectedFolder)?.name || 'Selected Folder'}
              </Typography>
              <TextField
                label="Search Tasks"
                value={taskSearch}
                onChange={(e) => setTaskSearch(e.target.value)}
                fullWidth
                size="small"
                sx={{ mb: 2 }}
                variant="outlined"
              />
              <Box display="flex" justifyContent="space-between" mb={2}>
                <Tooltip title="Add Task (Ctrl+T)">
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<AddIcon />}
                    onClick={() => setShowTaskPanel(true)}
                    sx={{ background: 'linear-gradient(45deg, #64b5f6, #1976d2)' }}
                  >
                    Add Task
                  </Button>
                </Tooltip>
                <Box>
                  <Button
                    variant="outlined"
                    onClick={handleExportTasks}
                    sx={{ mr: 1, borderColor: 'primary.main' }}
                  >
                    Export Tasks
                  </Button>
                  <Input type="file" onChange={handleImportTasks} accept=".json" style={{ display: 'none' }} id="import-tasks" />
                  <label htmlFor="import-tasks">
                    <Button variant="outlined" component="span" sx={{ borderColor: 'primary.main' }}>
                      Import Tasks
                    </Button>
                  </label>
                </Box>
              </Box>
              <DragDropContext onDragEnd={handleTaskDragEnd}>
                <Droppable droppableId="tasks">
                  {(provided, snapshot) => (
                    <List
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      sx={{ bgcolor: snapshot.isDraggingOver ? 'rgba(100, 181, 246, 0.1)' : 'transparent' }}
                    >
                      {filteredTasks.length > 0 ? (
                        filteredTasks.map((task, index) => (
                          <Draggable key={task.id} draggableId={task.id.toString()} index={index}>
                            {(provided, snapshot) => (
                              <Accordion
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                sx={{
                                  mb: 1,
                                  borderRadius: 8,
                                  bgcolor: snapshot.isDragging ? 'rgba(100, 181, 246, 0.3)' : 'background.default',
                                  '&:hover': { bgcolor: 'rgba(100, 181, 246, 0.1)' },
                                }}
                              >
                                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                  <Box display="flex" alignItems="center" width="100%">
                                    <Typography sx={{ flexGrow: 1 }}>{task.title}</Typography>
                                    <Chip
                                      label={task.priority}
                                      color={task.priority === 'High' ? 'error' : task.priority === 'Medium' ? 'warning' : 'success'}
                                      size="small"
                                      sx={{ mr: 1 }}
                                    />
                                    {task.dueDate && (
                                      <Typography
                                        variant="body2"
                                        color={isBefore(new Date(task.dueDate), new Date()) ? 'error' : 'text.secondary'}
                                        sx={{ mr: 1 }}
                                      >
                                        Due: {format(new Date(task.dueDate), 'MMM d')}
                                      </Typography>
                                    )}
                                    <Typography variant="body2" sx={{ mr: 1 }}>({task.status})</Typography>
                                  </Box>
                                </AccordionSummary>
                                <AccordionDetails>
                                  <ListItemText secondary={task.description} />
                                  {task.subtasks && task.subtasks.length > 0 && (
                                    <List>
                                      {task.subtasks.map((sub, subIndex) => (
                                        <ListItem key={subIndex} sx={{ py: 0.5 }}>
                                          <Checkbox
                                            checked={sub.completed}
                                            onChange={() => handleToggleSubtaskInList(task.id, subIndex)}
                                          />
                                          <ListItemText primary={sub.text} />
                                        </ListItem>
                                      ))}
                                    </List>
                                  )}
                                  <Box display="flex" mt={2}>
                                    <Tooltip title="Edit Task">
                                      <Button
                                        variant="text"
                                        color="primary"
                                        onClick={() => {
                                          setEditTask(task.id);
                                          setUpdatedTask({
                                            ...task,
                                            subtasks: task.subtasks || [],
                                            dueDate: task.dueDate ? new Date(task.dueDate) : null,
                                          });
                                        }}
                                        size="small"
                                        sx={{ mr: 1 }}
                                      >
                                        <EditIcon fontSize="small" />
                                      </Button>
                                    </Tooltip>
                                    <Button
                                      variant="contained"
                                      color="success"
                                      onClick={() => handleMarkComplete(task.id)}
                                      size="small"
                                      sx={{ mr: 1 }}
                                    >
                                      {task.status === 'TODO' ? 'Mark Done' : 'Mark Todo'}
                                    </Button>
                                    <Tooltip title="Delete Task">
                                      <Button
                                        variant="outlined"
                                        color="error"
                                        onClick={() => handleDeleteTask(task.id)}
                                        size="small"
                                        sx={{ mr: 1, borderColor: 'error.main' }}
                                      >
                                        Delete
                                      </Button>
                                    </Tooltip>
                                    <Tooltip title="View Report">
                                      <Button
                                        variant="text"
                                        color="info"
                                        onClick={() => handleShowTaskReport(task.id)}
                                        size="small"
                                      >
                                        <InfoIcon fontSize="small" />
                                      </Button>
                                    </Tooltip>
                                  </Box>
                                </AccordionDetails>
                              </Accordion>
                            )}
                          </Draggable>
                        ))
                      ) : (
                        <Typography>No tasks available</Typography>
                      )}
                      {provided.placeholder}
                    </List>
                  )}
                </Droppable>
              </DragDropContext>
            </Paper>
          ) : (
            <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 12 }}>
              <Typography variant="h6">Select a folder to view tasks</Typography>
            </Paper>
          )}
        </Grid>
      </Grid>

      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <Fade in={showFolderPanel}>
          <Box
            sx={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              bgcolor: 'background.paper',
              boxShadow: 24,
              p: 3,
              borderRadius: 12,
              minWidth: 300,
              zIndex: 1000,
            }}
          >
            <Typography variant="h6" gutterBottom>Add New Folder</Typography>
            <TextField
              label="Folder Name"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              fullWidth
              sx={{ mb: 2 }}
              variant="outlined"
              autoFocus
            />
            {addFolderError && (
              <Typography color="error" align="center" sx={{ mb: 2 }}>
                {addFolderError}
              </Typography>
            )}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                onClick={handleAddFolder}
                sx={{ mr: 1, background: 'linear-gradient(45deg, #64b5f6, #1976d2)' }}
                ref={createFolderButtonRef}
              >
                Create
              </Button>
              <Button
                variant="outlined"
                onClick={() => setShowFolderPanel(false)}
                sx={{ borderColor: 'primary.main' }}
              >
                Cancel
              </Button>
            </Box>
          </Box>
        </Fade>

        <Fade in={!!editFolder}>
          <Box
            sx={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              bgcolor: 'background.paper',
              boxShadow: 24,
              p: 3,
              borderRadius: 12,
              minWidth: 300,
              zIndex: 1000,
            }}
          >
            <Typography variant="h6" gutterBottom>Edit Folder</Typography>
            <TextField
              label="Folder Name"
              value={updatedFolderName}
              onChange={(e) => setUpdatedFolderName(e.target.value)}
              fullWidth
              sx={{ mb: 2 }}
              variant="outlined"
              autoFocus
            />
            {editFolderError && (
              <Typography color="error" align="center" sx={{ mb: 2 }}>
                {editFolderError}
              </Typography>
            )}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                onClick={handleUpdateFolder}
                sx={{ mr: 1, background: 'linear-gradient(45deg, #64b5f6, #1976d2)' }}
              >
                Update
              </Button>
              <Button
                variant="outlined"
                onClick={() => {
                  setEditFolder(null);
                  setUpdatedFolderName('');
                }}
                sx={{ borderColor: 'primary.main' }}
              >
                Cancel
              </Button>
            </Box>
          </Box>
        </Fade>

        <Fade in={showTaskPanel}>
          <Box
            sx={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              bgcolor: 'background.paper',
              boxShadow: 24,
              p: 3,
              borderRadius: 12,
              minWidth: { xs: 300, sm: 400 },
              zIndex: 1000,
            }}
          >
            <Typography variant="h6" gutterBottom>Add New Task</Typography>
            <TextField
              name="title"
              label="Title"
              value={newTask.title}
              onChange={handleInputChange}
              fullWidth
              sx={{ mb: 2 }}
              variant="outlined"
              autoFocus
            />
            <TextField
              name="description"
              label="Description"
              value={newTask.description}
              onChange={handleInputChange}
              fullWidth
              sx={{ mb: 2 }}
              variant="outlined"
            />
            <Select
              name="priority"
              value={newTask.priority}
              onChange={handleInputChange}
              fullWidth
              sx={{ mb: 2 }}
            >
              <MenuItem value="Low">Low</MenuItem>
              <MenuItem value="Medium">Medium</MenuItem>
              <MenuItem value="High">High</MenuItem>
            </Select>
            <DatePicker
              label="Due Date"
              value={newTask.dueDate}
              onChange={(date) => setNewTask({ ...newTask, dueDate: date, userId })}
              sx={{ mb: 2, width: '100%' }}
            />
            <Typography variant="subtitle1" sx={{ mb: 1 }}>Subtasks</Typography>
            <Box display="flex" alignItems="center" mb={2}>
              <TextField
                label="New Subtask"
                value={newSubtaskText}
                onChange={(e) => setNewSubtaskText(e.target.value)}
                fullWidth
                variant="outlined"
                autoFocus
              />
              <Button
                onClick={handleAddSubtask}
                sx={{ ml: 1, background: 'linear-gradient(45deg, #64b5f6, #1976d2)' }}
              >
                Add
              </Button>
            </Box>
            <List>
              {newTask.subtasks.map((sub, index) => (
                <ListItem key={index} sx={{ py: 0.5 }}>
                  <Checkbox checked={sub.completed} onChange={() => handleToggleSubtask(index)} />
                  <ListItemText primary={sub.text} />
                  <Tooltip title="Delete Subtask">
                    <IconButton size="small" color="error" onClick={() => handleDeleteSubtask(index)}>
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </ListItem>
              ))}
            </List>
            {addTaskError && (
              <Typography color="error" align="center" sx={{ mb: 2 }}>
                {addTaskError}
              </Typography>
            )}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                onClick={handleAddTask}
                sx={{ mr: 1, background: 'linear-gradient(45deg, #64b5f6, #1976d2)' }}
              >
                Add
              </Button>
              <Button
                variant="outlined"
                onClick={() => setShowTaskPanel(false)}
                sx={{ borderColor: 'primary.main' }}
              >
                Cancel
              </Button>
            </Box>
          </Box>
        </Fade>

        <Fade in={!!editTask}>
          <Box
            sx={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              bgcolor: 'background.paper',
              boxShadow: 24,
              p: 3,
              borderRadius: 12,
              minWidth: { xs: 300, sm: 400 },
              zIndex: 1000,
            }}
          >
            <Typography variant="h6" gutterBottom>Edit Task</Typography>
            <TextField
              name="title"
              label="Title"
              value={updatedTask.title || ''}
              onChange={handleUpdatedTaskChange}
              fullWidth
              sx={{ mb: 2 }}
              variant="outlined"
              autoFocus
            />
            <TextField
              name="description"
              label="Description"
              value={updatedTask.description || ''}
              onChange={handleUpdatedTaskChange}
              fullWidth
              sx={{ mb: 2 }}
              variant="outlined"
            />
            <TextField
              name="status"
              label="Status"
              value={updatedTask.status || 'TODO'}
              onChange={handleUpdatedTaskChange}
              fullWidth
              sx={{ mb: 2 }}
              variant="outlined"
            />
            <Select
              name="priority"
              value={updatedTask.priority || 'Medium'}
              onChange={handleUpdatedTaskChange}
              fullWidth
              sx={{ mb: 2 }}
            >
              <MenuItem value="Low">Low</MenuItem>
              <MenuItem value="Medium">Medium</MenuItem>
              <MenuItem value="High">High</MenuItem>
            </Select>
            <DatePicker
              label="Due Date"
              value={updatedTask.dueDate || null}
              onChange={(date) => setUpdatedTask({ ...updatedTask, dueDate: date })}
              sx={{ mb: 2, width: '100%' }}
            />
            <Typography variant="subtitle1" sx={{ mb: 1 }}>Subtasks</Typography>
            <Box display="flex" alignItems="center" mb={2}>
              <TextField
                label="New Subtask"
                value={updatedSubtaskText}
                onChange={(e) => setUpdatedSubtaskText(e.target.value)}
                fullWidth
                variant="outlined"
                autoFocus
              />
              <Button
                onClick={handleAddUpdatedSubtask}
                sx={{ ml: 1, background: 'linear-gradient(45deg, #64b5f6, #1976d2)' }}
              >
                Add
              </Button>
            </Box>
            <List>
              {Array.isArray(updatedTask.subtasks) && updatedTask.subtasks.length > 0 ? (
                updatedTask.subtasks.map((sub, index) => (
                  <ListItem key={index} sx={{ py: 0.5 }}>
                    <Checkbox checked={sub.completed || false} onChange={() => handleToggleSubtask(index, true)} />
                    <ListItemText primary={sub.text || ''} />
                    <Tooltip title="Delete Subtask">
                      <IconButton size="small" color="error" onClick={() => handleDeleteUpdatedSubtask(index)}>
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </ListItem>
                ))
              ) : (
                <Typography>No subtasks available</Typography>
              )}
            </List>
            {editTaskError && (
              <Typography color="error" align="center" sx={{ mb: 2 }}>
                {editTaskError}
              </Typography>
            )}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                onClick={handleUpdateTask}
                sx={{ mr: 1, background: 'linear-gradient(45deg, #64b5f6, #1976d2)' }}
              >
                Update
              </Button>
              <Button
                variant="outlined"
                onClick={() => {
                  setEditTask(null);
                  setUpdatedTask({ title: '', description: '', status: 'TODO', priority: 'Medium', dueDate: null, subtasks: [] });
                }}
                sx={{ borderColor: 'primary.main' }}
              >
                Cancel
              </Button>
            </Box>
          </Box>
        </Fade>

        <Fade in={!!showTaskReport}>
          <Box
            sx={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              bgcolor: 'background.paper',
              boxShadow: 24,
              p: 3,
              borderRadius: 12,
              minWidth: 300,
              zIndex: 1000,
            }}
          >
            <Typography variant="h6" gutterBottom>Task Report</Typography>
            <Typography><strong>ID:</strong> {showTaskReport?.id}</Typography>
            <Typography><strong>Start Time:</strong> {showTaskReport?.startTime}</Typography>
            <Typography><strong>End Time:</strong> {showTaskReport?.endTime}</Typography>
            <Typography><strong>Total Time:</strong> {showTaskReport?.totalTime}</Typography>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
              <Button
                variant="outlined"
                onClick={() => setShowTaskReport(null)}
                sx={{ borderColor: 'primary.main' }}
              >
                Close
              </Button>
            </Box>
          </Box>
        </Fade>
      </LocalizationProvider>

      <Snackbar open={snackbarOpen} autoHideDuration={6000} onClose={() => setSnackbarOpen(false)}>
        <Alert onClose={() => setSnackbarOpen(false)} severity="warning" sx={{ width: '100%' }}>
          You have past due tasks!
        </Alert>
      </Snackbar>

      {/* Snackbar for global errors */}
      <Snackbar open={!!error} autoHideDuration={6000} onClose={() => setError(null)}>
        <Alert onClose={() => setError(null)} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default App;