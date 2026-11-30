export async function signUp(username,email,password,answer,) {
    try{
    const resp = await fetch('/api/auth/signup', 
        {method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({username,email,password,answer})
        });

    if (!resp.ok)
      throw new Error(`HTTP error! Status : ${resp.status}`);

    const data = await resp.json();
    return data;
  }
   catch (error) {
    console.error('Error: ', error);
  }
    
}



export async function signIn(username,password) {
    try{
    const resp = await fetch('/api/auth/signin', 
        {method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({username,password})
        });

    if (!resp.ok)
      throw new Error(`HTTP error! Status: ${resp.status}`);

    const data = await resp.json();
    localStorage.setItem('token', data.token);
    return data;
  }
   catch (error) {
    console.error('Error: ', error);
  }
    
}

export async function reLoadPage() {
    // try
    // {
        const token =localStorage.getItem('token');
        if (!token)
            return;
        else 
        {
            const resp = await fetch('api/auth/refresh',
            {
                headers:{Authorization: `Bearer ${token}`}
            });
            const data = await resp.json();
            if (!resp.ok())
            {
                localStorage.removeItem('token');
                return null;
            }
            else
            {
                const refresh = await fetch('api/auth/me');
                const meData = refresh.json();
                return meData;

            }
        }
    // }
//      catch (error) {
//     console.error('Error: ', error);
//   }
    
    
    
}


export  async function logout() {
    localStorage.removeItem('token');
      
}