'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/auth';
import { redirect, RedirectType } from 'next/navigation';

interface Repo {
    name: string;
    html_url: string;
    description: string;
    language?: string;
    stargazers_count?: number;
    forks_count?: number;
    updated_at?: string;
    private?: boolean;
}

function UserInfo() {
    const [repositories, setRepositories] = useState<Repo[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const { user, logout } = useAuth();

    useEffect(() => {
        const token = localStorage.getItem('githubToken');
        if (token) {
            console.log("token exists");
            fetchRepositories(token);
        } else {
            setLoading(false);
        }
    }, []);

    const fetchRepositories = async (githubToken: string) => {
        try {
            setLoading(true);
            const reposResponse = await fetch('https://api.github.com/user/repos?sort=updated&direction=desc&per_page=50', {
                headers: {
                    Authorization: `Bearer ${githubToken}`,
                    Accept: 'application/vnd.github.v3+json',
                },
            });

            if (!reposResponse.ok) {
                throw new Error('Failed to fetch repositories');
            }

            const repos: Repo[] = await reposResponse.json();
            console.log('GitHub Repositories:', repos);
            setRepositories(repos);
        } catch (err) {
            console.error('Error fetching repos:', err);
        } finally {
            setLoading(false);
        }
    };

    const filteredRepos = repositories.filter(repo =>
        repo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (repo.description && repo.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const getLanguageColor = (language: string) => {
        const colors: { [key: string]: string } = {
            JavaScript: '#f1e05a',
            TypeScript: '#2b7489',
            Python: '#3572A5',
            Java: '#b07219',
            'C++': '#f34b7d',
            'C#': '#239120',
            Go: '#00ADD8',
            Rust: '#dea584',
            PHP: '#4F5D95',
            Ruby: '#701516',
            Swift: '#ffac45',
            Kotlin: '#F18E33',
            Dart: '#00B4AB',
            HTML: '#e34c26',
            CSS: '#1572B6',
            Vue: '#4FC08D',
            React: '#61DAFB',
        };
        return colors[language] || '#6b7280';
    };

    if (!user) {
        console.log('no token');
        return null;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
            {/* Header Section */}
            <div className="relative overflow-hidden bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
                <div className="absolute inset-0 bg-black/20"></div>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600/30 to-purple-600/30"></div>
                
                {/* Decorative elements */}
                <div className="absolute top-0 left-0 w-72 h-72 bg-white/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl translate-x-1/3 translate-y-1/3"></div>
                
                <div className="relative max-w-7xl mx-auto px-6 py-16">
                    <div className="flex flex-col lg:flex-row items-center gap-8">
                        {/* Profile Section */}
                        <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
                            <div className="relative group">
                                <div className="absolute -inset-1 bg-gradient-to-r from-pink-500 to-yellow-500 rounded-full blur opacity-75 group-hover:opacity-100 transition duration-300"></div>
                                <img 
                                    src={user.photoURL} 
                                    alt="Profile" 
                                    className="relative w-24 h-24 lg:w-32 lg:h-32 rounded-full border-4 border-white/20 shadow-2xl object-cover"
                                />
                                <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 rounded-full border-4 border-white shadow-lg"></div>
                            </div>
                            <div className="mt-6">
                                <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">
                                    {user.displayName || 'GitHub User'}
                                </h1>
                                <p className="text-blue-100 text-lg font-medium mb-4">{user.email}</p>
                                <div className="flex items-center gap-4">
                                    <div className="bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 text-white font-medium">
                                        {repositories.length} Repositories
                                    </div>
                                    <button
                                        onClick={logout}
                                        className="group relative px-6 py-2 bg-white/10 backdrop-blur-sm text-white font-medium rounded-full border border-white/20 hover:bg-white/20 transition-all duration-300 hover:scale-105"
                                    >
                                        <span className="flex items-center gap-2">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                            </svg>
                                            Logout
                                        </span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Stats Cards */}
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-lg lg:max-w-none">
                            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center border border-white/20">
                                <div className="text-3xl font-bold text-white mb-2">
                                    {repositories.reduce((acc, repo) => acc + (repo.stargazers_count || 0), 0)}
                                </div>
                                <div className="text-blue-100 font-medium">Total Stars</div>
                            </div>
                            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center border border-white/20">
                                <div className="text-3xl font-bold text-white mb-2">
                                    {repositories.reduce((acc, repo) => acc + (repo.forks_count || 0), 0)}
                                </div>
                                <div className="text-blue-100 font-medium">Total Forks</div>
                            </div>
                            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center border border-white/20">
                                <div className="text-3xl font-bold text-white mb-2">
                                    {repositories.filter(repo => !repo.private).length}
                                </div>
                                <div className="text-blue-100 font-medium">Public Repos</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-6 py-12">
                {/* Search and Filters */}
                <div className="mb-8">
                    <div className="relative max-w-md mx-auto lg:mx-0">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            placeholder="Search repositories..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl border border-gray-200 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-300 text-gray-900 placeholder-gray-500 shadow-lg"
                        />
                    </div>
                </div>

                {/* Repositories Section */}
                <div>
                    <div className="flex items-center gap-3 mb-8">
                        <h2 className="text-3xl font-bold text-gray-900">Your Repositories</h2>
                        <div className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-semibold">
                            {filteredRepos.length}
                        </div>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="bg-white rounded-2xl p-6 shadow-lg animate-pulse">
                                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                                    <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                                    <div className="h-3 bg-gray-200 rounded w-2/3 mb-4"></div>
                                    <div className="flex gap-2">
                                        <div className="h-6 bg-gray-200 rounded w-16"></div>
                                        <div className="h-6 bg-gray-200 rounded w-12"></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredRepos.map((repo, index) => (
                                <div 
                                    key={index}
                                    className="group bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl border border-gray-100 hover:border-indigo-200 transition-all duration-300 hover:-translate-y-1"
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-3 h-3 rounded-full ${repo.private ? 'bg-yellow-500' : 'bg-green-500'}`}></div>
                                            {repo.private && (
                                                <svg className="w-4 h-4 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                                                </svg>
                                            )}
                                        </div>
                                        <a
                                            href={repo.html_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-gray-400 hover:text-indigo-600 transition-colors"
                                        >
                                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                                                <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
                                            </svg>
                                        </a>
                                    </div>

                                    <a
                                        href={repo.html_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="block mb-3 group-hover:text-indigo-600 transition-colors"
                                    >
                                        <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">
                                            {repo.name}
                                        </h3>
                                    </a>

                                    <p className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-2 min-h-[2.5rem]">
                                        {repo.description || 'No description available'}
                                    </p>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4 text-sm text-gray-500">
                                            {repo.language && (
                                                <div className="flex items-center gap-1">
                                                    <div 
                                                        className="w-3 h-3 rounded-full" 
                                                        style={{ backgroundColor: getLanguageColor(repo.language) }}
                                                    ></div>
                                                    <span className="font-medium">{repo.language}</span>
                                                </div>
                                            )}
                                            {repo.stargazers_count !== undefined && repo.stargazers_count > 0 && (
                                                <div className="flex items-center gap-1">
                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                                    </svg>
                                                    <span>{repo.stargazers_count}</span>
                                                </div>
                                            )}
                                            {repo.forks_count !== undefined && repo.forks_count > 0 && (
                                                <div className="flex items-center gap-1">
                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M7.707 3.293a1 1 0 010 1.414L5.414 7H11a7 7 0 017 7v2a1 1 0 11-2 0v-2a5 5 0 00-5-5H5.414l2.293 2.293a1 1 0 11-1.414 1.414L2.586 7l3.707-3.707a1 1 0 011.414 0z" clipRule="evenodd" />
                                                    </svg>
                                                    <span>{repo.forks_count}</span>
                                                </div>
                                            )}
                                        </div>
                                        
                                        {repo.updated_at && (
                                            <div className="text-xs text-gray-400">
                                                Updated {formatDate(repo.updated_at)}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {!loading && filteredRepos.length === 0 && searchTerm && (
                        <div className="text-center py-16">
                            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">No repositories found</h3>
                            <p className="text-gray-600">Try adjusting your search terms</p>
                        </div>
                    )}

                    {!loading && repositories.length === 0 && (
                        <div className="text-center py-16">
                            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                                <svg className="w-12 h-12 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h4a1 1 0 010 2H6.414l2.293 2.293a1 1 0 01-1.414 1.414L5 6.414V8a1 1 0 01-2 0V4zm9 1a1 1 0 010-2h4a1 1 0 011 1v4a1 1 0 01-2 0V6.414l-2.293 2.293a1 1 0 11-1.414-1.414L13.586 5H12zm-9 7a1 1 0 012 0v1.586l2.293-2.293a1 1 0 111.414 1.414L6.414 15H8a1 1 0 010 2H4a1 1 0 01-1-1v-4zm13-1a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 010-2h1.586l-2.293-2.293a1 1 0 111.414-1.414L15 13.586V12a1 1 0 011-1z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">No repositories yet</h3>
                            <p className="text-gray-600">Create your first repository to get started</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default UserInfo;