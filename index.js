const http = require('http')
const path = require('path');
const fs = require('fs')
const games = require('./data/games.json')

const PORT = 3000

const addGame = async (game) => {
    const gamePath = path.join(__dirname, 'data', 'games.json');
    const data = await fs.promises.readFile(gamePath, 'utf-8');
    const gameData = JSON.parse(data);

    const newId = gameData.length > 0 ? Math.max(...gameData.map(g => g.id)) + 1 : 1;
    const newGame = { ...game, id: newId };
    gameData.push(newGame);
    await fs.promises.writeFile(gamePath, JSON.stringify(gameData, null, 2))


    return newGame;
}

const server = http.createServer((req, res) => {
    if (req.url === '/api/game' && req.method === 'GET') {
        res.writeHead(200, { 'Content-type': 'application/json' })
        res.end(JSON.stringify(games))
    }
    else if (req.url.startsWith('/api/game/') && req.method === 'GET') {
        const gameId = req.url.split('/')[3];
        const game = games.find(g => g.id === parseInt(gameId));
        if (game) {
            res.writeHead(200, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify(game))
        } else {

            res.writeHead(404, { 'content-Type': 'text/plain' })
            res.end('Game not found')
        }

    } else if (req.url === '/api/addgame' && req.method === 'POST') {
        console.log('POST route hit');
        let body = '';

        req.on('data', chuck => {
            body += chuck.toString();
        })

        req.on('end', async () => {
            const newGame = JSON.parse(body);
            const result = await addGame(newGame);
            res.writeHead(200, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify(result))
        })

    }
    else {

        res.writeHead(404, { 'Content-type': 'text/plain' })
        res.end('Page not found')
    }
})

server.listen(PORT, () => {
    console.log(`server is running at port: ${PORT}`);
})
