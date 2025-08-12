import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminLoginPage = () => {
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = (e) => {
        e.preventDefault();
        // This is a simple check. In a real app, this would be more secure.
        if (password === '201') {
            // Store the password in session storage to use for API calls
            sessionStorage.setItem('adminPassword', password);
            navigate('/admin/dashboard'); // Redirect to the admin dashboard
        } else {
            setError('סיסמה שגויה');
        }
    };

    return (
        <div className="max-w-sm mx-auto mt-20">
            <div className="bg-white p-8 rounded-xl shadow-lg text-center">
                <h1 className="text-2xl font-bold mb-6">כניסת מנהל</h1>
                <form onSubmit={handleLogin}>
                    <div className="mb-4">
                        <label htmlFor="password" className="sr-only">סיסמה</label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="הזן סיסמה"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                    </div>
                    {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
                    <button
                        type="submit"
                        className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                    >
                        כניסה
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AdminLoginPage;