import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Loader2, ArrowRight } from 'lucide-react';

const Auth = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login, signup } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            if (isLogin) {
                await login(email, password);
                navigate('/');
            } else {
                await signup(email, password, name, 'viewer');
                setIsLogin(true);
                setError('Identity registered. Proceed to authentication.');
            }
        } catch (err) {
            setError(err.response?.data?.errBody || 'Connection failed. Verify credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-bg text-text-primary flex flex-col md:flex-row selection:bg-accent selection:text-bg overflow-hidden">
            {/* Left Side: Branding */}
            <div className="md:w-1/2 p-12 md:p-32 flex flex-col justify-between border-b md:border-b-0 md:border-r border-border bg-surface relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                    <svg width="400" height="400" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="200" cy="200" r="199" stroke="currentColor" strokeWidth="2" />
                        <circle cx="200" cy="200" r="150" stroke="currentColor" strokeWidth="1" strokeDasharray="10 10" />
                        <circle cx="200" cy="200" r="100" stroke="currentColor" strokeWidth="1" />
                    </svg>
                </div>

                <div className="relative z-10">
                    <span className="font-mono text-[10px] uppercase tracking-[0.5em] text-accent mb-6 block">Secure Archive Log</span>
                    <h1 className="font-editorial text-7xl md:text-9xl font-black leading-none tracking-tightest">
                        Pod<br /><span className="italic font-light">Log</span>
                    </h1>
                </div>

                <div className="max-w-xs relative z-10">
                    <p className="font-mono text-[10px] leading-loose uppercase tracking-[0.2em] text-text-muted">
                        Unauthorized access into the broadcast logs is strictly monitored. Ensure your encryption keys are valid.
                    </p>
                </div>
            </div>

            {/* Right Side: Identity Input */}
            <div className="md:w-1/2 p-12 md:p-32 flex items-center justify-center bg-bg">
                <div className="w-full max-w-sm staggered-entry">
                    <div className="mb-16">
                        <h2 className="font-editorial text-4xl mb-4 font-bold">
                            {isLogin ? 'Access Entry' : 'New Identity'}
                        </h2>
                        <div className="h-0.5 w-12 bg-accent" />
                    </div>

                    {error && (
                        <div className="border border-red-500/20 text-red-400 p-4 mb-8 font-mono text-[10px] uppercase tracking-widest bg-green-400/5">
                            SUCCESS: {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-12 font-mono">
                        {!isLogin && (
                            <div className="space-y-2">
                                <label className="block text-[9px] uppercase tracking-[0.3em] text-text-muted">Operator_Name</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-transparent border-b border-border py-2 text-xs focus:outline-none focus:border-accent transition-all"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="block text-[9px] uppercase tracking-[0.3em] text-text-muted">Network_ID</label>
                            <input
                                type="email"
                                required
                                className="w-full bg-transparent border-b border-border py-2 text-xs focus:outline-none focus:border-accent transition-all"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="block text-[9px] uppercase tracking-[0.3em] text-text-muted">Cipher_Key</label>
                            <input
                                type="password"
                                required
                                className="w-full bg-transparent border-b border-border py-2 text-xs focus:outline-none focus:border-accent transition-all"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>

                        <div className="pt-8 flex flex-col gap-8">
                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-accent text-bg py-5 px-8 flex items-center justify-between group hover:brightness-110 transition-all disabled:opacity-50"
                            >
                                <span className="text-[10px] font-bold uppercase tracking-[0.4em]">
                                    {loading ? 'SYNCHRONIZING...' : (isLogin ? 'ESTABLISH LINK' : 'INITIALIZE PROTOCOL')}
                                </span>
                                {!loading && <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />}
                            </button>

                            <button
                                type="button"
                                onClick={() => setIsLogin(!isLogin)}
                                className="text-[10px] uppercase tracking-[0.2em] text-text-muted hover:text-accent transition-colors text-left"
                            >
                                {isLogin ? "Generate New Node Access?" : "Return to Access Panel?"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Auth;
