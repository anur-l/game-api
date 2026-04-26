const http = require('http')
const path = require('path');
const fs = require('fs')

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

const updateGame = async (game) => {
    const gamePath = path.join(__dirname, 'data', 'games.json');
    const data = await fs.promises.readFile(gamePath, 'utf-8');
    const gameData = JSON.parse(data);

    const index = gameData.findIndex(g => g.id === Number(game.id));
    if (index !== -1) {
        gameData[index] = { ...gameData[index], ...game };
        await fs.promises.writeFile(gamePath, JSON.stringify(gameData, null, 2));
        return gameData[index];
    }

    return null;
}

const getAllGame = async () => {
    const gamePath = path.join(__dirname, 'data', 'games.json');
    const data = await fs.promises.readFile(gamePath, 'utf-8');
    return JSON.parse(data);
}

const server = http.createServer(async (req, res) => {
    if (req.url === '/api/game' && req.method === 'GET') {
        const games = await getAllGame();
        res.writeHead(200, { 'Content-type': 'application/json' })
        res.end(JSON.stringify(games))
    }
    else if (req.url.startsWith('/api/game/') && req.method === 'GET') {
        const games = await getAllGame();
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
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        })

        req.on('end', async () => {
            const newGame = JSON.parse(body);
            const result = await addGame(newGame);
            res.writeHead(200, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify(result))
        })

    } else if (req.url === '/api/updategame' && req.method === 'PUT') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        })
        req.on('end', async () => {
            const updategame = JSON.parse(body);
            if (!updategame.id) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Game ID is required' }));
                return;
            }
            const result = await updateGame(updategame);
            if (result) {
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(result));
            } else {
                res.writeHead(404, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Game not found' }));
            }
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


