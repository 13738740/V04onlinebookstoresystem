import React from "react";
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from "./home";
import Chat from "./chat";
import Collection from "./collection";
import Shop from "./shop";
import Admin from './admin';
import About from './about';
import { useAuth0 } from '@auth0/auth0-react';

const AdminRoute = ({ children }) => {
    const { isAuthenticated, user, isLoading } = useAuth0();

    if (isLoading) return <div>Loading...</div>;

    const adminList = ["s1373874@live.hkmu.edu.hk"]; 
    const userEmail = user?.email?.toLowerCase() || '';
    
    console.log("Auth Status:", isAuthenticated);
    console.log("Logged in User Email:", userEmail);
    
    const isAdmin = isAuthenticated && adminList.includes(userEmail);

    if (!isAdmin) {
        console.warn("Access Denied. Is email in list?", adminList.includes(userEmail));
        return <Navigate to='/' replace />;
    }

    return children;
};

const Rout = () => { 
    return (
        <Routes>
            <Route path='/' element={<Home />} />
            <Route path='/shop' element={<Shop />} />
            <Route path='/collection' element={<Collection />} />
            <Route path='/about' element={<About />} />
            <Route path='/chat' element={<Chat />} />
            <Route path='/admin' element={
                <AdminRoute>
                    <Admin />
                </AdminRoute>
            } />
        </Routes>
    );
};

export default Rout;