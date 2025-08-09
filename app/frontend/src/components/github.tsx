'use client'
import { signInWithPopup, GithubAuthProvider } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useAuth } from '../hooks/auth';
import {saveuser} from '../lib/api'
export default function GitHubAuth() {
  const { user, logout } = useAuth();

  const signInWithGitHub = async () => {
    try {
      const provider = new GithubAuthProvider();

      // Optional: Add scopes
      provider.addScope('repo');
      provider.addScope('user:email');

      const result = await signInWithPopup(auth, provider);

      // Get GitHub access token (useful for GitHub API calls)
      const credential = GithubAuthProvider.credentialFromResult(result);

      const githubToken = credential?.accessToken;

      // saveuser(result.user, githubToken)
      if(githubToken){
        localStorage.setItem("githubToken", githubToken)
        localStorage.setItem("loggedIn", "true")
      }
      console.log('GitHub user:', result, githubToken);
    } catch (error) {
      console.error('GitHub auth error:', error);
    }
  };

  if (user) {
    return (
      <div>
        <p>Welcome, {user.displayName || user.email}!</p>
        <img src={user.photoURL} alt="Profile" width={50} height={50} />
        <button onClick={logout}>Logout</button>
      </div>
    );
  }

  return (
    <button onClick={signInWithGitHub}>
      Sign in with GitHub
    </button>
  );
}