const API = '/api';

async function post_method(endpoint, body) {
  const response = await fetch(`${API}/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json'},
	
    body: JSON.stringify(body),
  });
  console.log(response.status);
  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }

  return response.json();
}

async function get_method(endpoint,param)
{
  const  Query  =  URLSearchParams(param).toString();
  const  url =  `${API}/${endpoint}${Query ? `?${Query}` : ''}`;
  const  response = await fetch(url,{
    method : 'GET',
    header: {'Content-Type':'application/json'},
  });
  if(!response.ok)
      throw new  Error(`GET method got an error ${response.status}`);
  return response.json;
}

export const createGame = (difficulty) => post_method('games', { difficulty });
export const checkCell = (gameId, row, column, val) => post_method(`games/${gameId}/checkcell`, {row,column,val});
export const submitGame = (gameId, grid) => post_method(`games/${gameId}/submit`, { grid });

export  const  getfriendlist = (userID) =>  get_method('user/freinds',userID);
export  const  setnewfreind = ({userID,freindID}) =>  post_method('user/setfreind',{userID,freindID});
