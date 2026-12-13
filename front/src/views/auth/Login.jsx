import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { Lock, Mail, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../api.js';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showpassword, setShowpassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await api.post('/user/login',  { email, password });

            const data = await response.data;
            if (!response.status === 200) throw new Error(data.message || 'Login failed');

            login(data.user, data.token);

            if (data.user.role === 'admin') navigate('/admin');
            else if (data.user.role === 'farmer') navigate('/farmer');
            else if (data.user.role === 'buyer') navigate('/buyer');
            else navigate('/unauthorized');

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex h-screen items-center justify-center bg-gray-100 px-4 font-sans">
            <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
                <h2 className="text-center text-3xl font-bold tracking-tight text-gray-900">🌱 SmartAgri</h2>
                <p className="mt-2 text-center text-sm text-gray-600">Sign in to access your dashboard</p>
                <p className="mt-2 text-sm text-slate-500">
                    New to the network platform?{' '}
                    <Link to="/register" className="font-semibold text-emerald-600 hover:text-emerald-500 transition-colors underline decoration-emerald-200 decoration-2 font-medium">
                        Create an Account Profile Here
                    </Link>
                </p>

                {error && (
                    <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div >
                        <label className='text-sm font-medium'>Email</label>
                        <div className='relative mt-1.5'>
                            <Mail className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400'/>
                            <input
                                type="email"
                                value={email}
                                placeholder='nakiddesmart@hostel.com'
                                onChange={(e)=> setEmail(e.target.value) }
                                className='w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-black focus:ring-2 focus:ring-black/10 outline-none transtion'
                             />
                        </div>
                    </div>

                    <div>
                        <label  className='text-sm font-medium'>Password</label>
                        <div className='relative mt-1.5'>
                            <Lock className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400'/>
                            <input
                                type={showpassword? "text": "password"}
                                value={password}
                                placeholder='••••••••'
                                onChange={(e)=> setPassword(e.target.value)}
                                className='w-full pl-11 pr-11 py-2.5 rounded-xl border border-gray-200 focus:border-black focus:ring-2 focus:ring-black/10 outline-none transtion'
                             />
                             <button 
                                type='button'
                                onClick={()=>setShowpassword(!showpassword)}
                                className='absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 hover:text-black'
                             >{showpassword?<EyeOff className='w-5 h-5'/>:<Eye className='w-5 h-5'/>}</button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full justify-center rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:opacity-50"
                    >
                        {loading ? 'Authenticating...' : 'Sign In'}
                    </button>
                </form>
                <p className='text-center text-sm text-gray-500 mt-6'>Forgot Password ? <span className='text-black font-medium cursor-pointer'>Reset</span></p>
            </div>
        </div>
    );
};

export default Login;