import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { logout } from '../store/slices/authSlice';
import { Bell, Menu, X, LogOut, User, BarChart3 } from 'lucide-react';

const Navbar = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { unreadCount } = useSelector(state => state.alert);
    const [isOpen, setIsOpen] = useState(false);

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    return ( <
        nav className = "bg-white shadow-md sticky top-0 z-50" >
        <
        div className = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" >
        <
        div className = "flex justify-between items-center h-16" > { /* Logo */ } <
        Link to = "/"
        className = "flex items-center space-x-2" >
        <
        BarChart3 className = "h-8 w-8 text-blue-600" / >
        <
        span className = "text-xl font-bold text-gray-900" > UPI Analyzer < /span> <
        /Link>

        { /* Desktop Menu */ } <
        div className = "hidden md:flex items-center space-x-8" >
        <
        Link to = "/"
        className = "text-gray-700 hover:text-blue-600 transition" >
        Dashboard <
        /Link> <
        Link to = "/transactions"
        className = "text-gray-700 hover:text-blue-600 transition" >
        Transactions <
        /Link> <
        Link to = "/alerts"
        className = "relative text-gray-700 hover:text-blue-600 transition" >
        <
        Bell className = "h-6 w-6" / > {
            unreadCount > 0 && ( <
                span className = "absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full" > { unreadCount } <
                /span>
            )
        } <
        /Link> <
        Link to = "/profile"
        className = "text-gray-700 hover:text-blue-600 transition" >
        <
        User className = "h-6 w-6" / >
        <
        /Link> <
        button onClick = { handleLogout }
        className = "flex items-center space-x-2 text-red-600 hover:text-red-700 transition" >
        <
        LogOut className = "h-5 w-5" / >
        <
        span > Logout < /span> <
        /button> <
        /div>

        { /* Mobile Menu Button */ } <
        button onClick = {
            () => setIsOpen(!isOpen) }
        className = "md:hidden text-gray-700 hover:text-blue-600" >
        { isOpen ? < X className = "h-6 w-6" / > : < Menu className = "h-6 w-6" / > } <
        /button> <
        /div>

        { /* Mobile Menu */ } {
            isOpen && ( <
                div className = "md:hidden pb-4 space-y-2" >
                <
                Link to = "/"
                className = "block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded transition" >
                Dashboard <
                /Link> <
                Link to = "/transactions"
                className = "block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded transition" >
                Transactions <
                /Link> <
                Link to = "/alerts"
                className = "block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded transition" >
                Alerts <
                /Link> <
                Link to = "/profile"
                className = "block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded transition" >
                Profile <
                /Link> <
                button onClick = { handleLogout }
                className = "w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded transition" >
                Logout <
                /button> <
                /div>
            )
        } <
        /div> <
        /nav>
    );
};

export default Navbar;
