const spotifyRouter = require("../../routes/spotify.js");

/*
mockujesz axios

[ ] GET /login → redirect (302), Location zawiera accounts.spotify.com
[ ] POST /refresh bez refresh_token → 400
[ ] GET /playlists — Spotify zwraca 401 → Twoja trasa też zwraca 401 (przekazanie statusu)
[ ] pozostałe GET-y: sukces + błąd axios → 500 
*/

test.todo();
