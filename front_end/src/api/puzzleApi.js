import { apiRequest } from "./client.js";


// export function getPuzzle(level) {

  return apiRequest(`/api/games?level=${encodeURIComponent(level)}`);
}

// export async function getPuzzle(level) {
//     try{
//     const numPlayers = 1;
//     const playerIds = ['0'];
//     const resp = await fetch('/api/games', 
//         {method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({level,numPlayers,playerIds})
//         });

//     if (!resp.ok)
//       throw new Error(`HTTP error! Status : ${resp.status}`);

//     const data = await resp.json();
//     return data;
//   }
//    catch (error) {
//     console.error('Error: ', error);
//   }
    
// }
