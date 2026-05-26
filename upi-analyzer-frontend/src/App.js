import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Alerts from './pages/Alerts';
import Profile from './pages/Profile';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import { authService } from './services';
import { setUser } from './store/slices/authSlice';
import { connectWebSocket } from './services/websocket';

function App() {
    const dispatch = useDispatch();
    const { token, user } = useSelector(state => state.auth);

    useEffect(() => {
        const loadUser = async() => {
            if (token) {
                try {
                    const response = await authService.getCurrentUser();
                    dispatch(setUser(response.data));
                    connectWebSocket(token);
                } catch (error) {
                    console.error('Error loading user:', error);
                }
            }
        };
        loadUser();
    }, [token, dispatch]);

    return ( <
            Router >
            <
            div className = "min-h-screen bg-gray-50" > { user && < Navbar / > } <
            Routes >
            <
            Route path = "/login"
            element = { < Login / > }
            /> <
            Route path = "/register"
            element = { < Register / > }
            /> <
            Route path = "/"
            element = { < PrivateRoute > < Dashboard / > < /PrivateRoute>} / >
                <
                Route path = "/transactions"
                element = { < PrivateRoute > < Transactions / > < /PrivateRoute>} / >
                    <
                    Route path = "/alerts"
                    element = { < PrivateRoute > < Alerts / > < /PrivateRoute>} / >
                        <
                        Route path = "/profile"
                        element = { < PrivateRoute > < Profile / > < /PrivateRoute>} / >
                            <
                            Route path = "*"
                            element = { < Navigate to = "/" / > }
                            /> <
                            /Routes> <
                            /div> <
                            /Router>
                        );
                    }

                    export default App;