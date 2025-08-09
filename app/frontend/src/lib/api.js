import { useAuth } from '../hooks/auth.tsx';

export const useApiCall = () => {
  const { user } = useAuth();

  const callApi = async (endpoint, options = {}) => {
    if (!user?.token) {
      throw new Error('No authentication token');
    }

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${endpoint}`, {
      ...options,
      headers: {
        ...options.headers,
        'Authorization': `Bearer ${user.token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('API call failed');
    }

    return response.json();
  };

  return { callApi };
};

export const saveuser = async (result, githubToken ) => {
  try {
    const user = result;
    const payload = {
      uid: user.uid,
      github_id: user.providerData[0]?.uid || null,
      login: user.displayName || user.email,
      name: user.displayName || null,
      email: user.email || null,
      access_token: githubToken,
      repos: [], // You can fill this after pulling repo list
      selected_repo: null,
      permissions: {},
      created_at: new Date().toISOString()
    };
    console.log(payload)
    const res = await fetch('http://127.0.0.1:8000/user/saveUser', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${await user.getIdToken()}`
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if(data){
      console.log('User saved:', data);
    }
  } catch (error) {
    console.error('Error saving user:', error);
  }
};
